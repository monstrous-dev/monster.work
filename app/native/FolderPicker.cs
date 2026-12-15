// monster.work's native folder picker — the SAME dialog data.monster shows.
//
// data.monster (Tauri) opens folders through tauri-plugin-dialog -> rfd, which calls
// IFileOpenDialog with FOS_PICKFOLDERS, sets no title and no button label (so Windows says
// "Select Folder" / "Select Folder"), and passes the app window as owner (so the dialog is modal
// and centred over it). This file makes exactly those calls. It is compiled ONCE with the csc.exe
// every Windows ships (.NET Framework 4) and cached, so a click costs a process spawn (~50 ms),
// not PowerShell's 4 s cold start plus an in-process C# compile.
//
// Owner: the server is a background process, so its own window could never come to the front.
// The window the person just clicked in (the browser) IS the foreground window; we own the dialog
// to it and attach to its input thread, so the dialog opens in front, centred over the browser.
//
// usage: FolderPicker.exe [initialDir]   -> prints the chosen path, or CANCELLED
using System;
using System.Runtime.InteropServices;

[ComImport, Guid("DC1C5A9C-E88A-4dde-A5A1-60F82A20AEF7")]
class FileOpenDialogRCW { }

[ComImport, Guid("d57c7288-d4ad-4768-be02-9d969532d960"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IFileOpenDialog
{
    [PreserveSig] int Show(IntPtr parent);
    void SetFileTypes(uint cFileTypes, IntPtr rgFilterSpec);
    void SetFileTypeIndex(uint iFileType);
    void GetFileTypeIndex(out uint piFileType);
    void Advise(IntPtr pfde, out uint pdwCookie);
    void Unadvise(uint dwCookie);
    void SetOptions(uint fos);
    void GetOptions(out uint pfos);
    void SetDefaultFolder(IShellItem psi);
    void SetFolder(IShellItem psi);
    void GetFolder(out IShellItem ppsi);
    void GetCurrentSelection(out IShellItem ppsi);
    void SetFileName([MarshalAs(UnmanagedType.LPWStr)] string pszName);
    void GetFileName(out IntPtr pszName);
    void SetTitle([MarshalAs(UnmanagedType.LPWStr)] string pszTitle);
    void SetOkButtonLabel([MarshalAs(UnmanagedType.LPWStr)] string pszText);
    void SetFileNameLabel([MarshalAs(UnmanagedType.LPWStr)] string pszLabel);
    void GetResult(out IShellItem ppsi);
}

[ComImport, Guid("43826d1e-e718-42ee-bc55-a1e261c37bfe"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IShellItem
{
    void BindToHandler(IntPtr pbc, ref Guid bhid, ref Guid riid, out IntPtr ppv);
    void GetParent(out IShellItem ppsi);
    void GetDisplayName(uint sigdnName, out IntPtr ppszName);
}

static class Program
{
    // The server spawns this winexe with piped stdio and NO console — Console.OutputEncoding and
    // other console APIs throw IOException ("The handle is invalid") there, which once swallowed
    // every successful pick (2026-12-15). The result is therefore written as UTF-8 bytes straight
    // onto the stdout pipe, which works with or without a console.
    static void WriteOut(string text)
    {
        try
        {
            using (var stdout = new System.IO.StreamWriter(System.Console.OpenStandardOutput(), new System.Text.UTF8Encoding(false), 256))
            {
                stdout.AutoFlush = true;
                stdout.Write(text);
            }
        }
        catch (System.IO.IOException)
        {
            // stdout unusable — the caller shows its own error; nothing safe to write.
            Environment.Exit(3);
        }
    }

    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    static extern int SHCreateItemFromParsingName(string pszPath, IntPtr pbc, ref Guid riid, out IShellItem ppv);
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, IntPtr pid);
    [DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();
    [DllImport("user32.dll")] static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);

    [STAThread]
    static int Main(string[] args)
    {
        string initial = args.Length > 0 ? args[0] : "";
        IntPtr owner = GetForegroundWindow();
        uint fg = owner == IntPtr.Zero ? 0 : GetWindowThreadProcessId(owner, IntPtr.Zero);
        uint me = GetCurrentThreadId();
        bool attached = fg != 0 && fg != me && AttachThreadInput(me, fg, true);
        try
        {
            var dlg = (IFileOpenDialog)new FileOpenDialogRCW();
            uint opts;
            dlg.GetOptions(out opts);
            dlg.SetOptions(opts | 0x20u | 0x40u | 0x800u); // PICKFOLDERS | FORCEFILESYSTEM | PATHMUSTEXIST (rfd's set)
            if (initial.Length > 0 && System.IO.Directory.Exists(initial))
            {
                Guid iid = typeof(IShellItem).GUID;
                IShellItem folder;
                if (SHCreateItemFromParsingName(initial, IntPtr.Zero, ref iid, out folder) == 0) dlg.SetFolder(folder);
            }
            // Stay attached while Show() creates and activates the dialog, then let go so the
            // browser's input queue is never tied to ours for the whole time the dialog is open.
            if (attached)
            {
                var release = new System.Threading.Thread(() =>
                {
                    System.Threading.Thread.Sleep(400);
                    AttachThreadInput(me, fg, false);
                });
                release.IsBackground = true;
                release.Start();
                attached = false;
            }
            if (dlg.Show(owner) != 0) { WriteOut("CANCELLED"); return 0; }
            IShellItem item;
            dlg.GetResult(out item);
            IntPtr psz;
            item.GetDisplayName(0x80058000u, out psz); // SIGDN_FILESYSPATH
            WriteOut(Marshal.PtrToStringUni(psz));
            Marshal.FreeCoTaskMem(psz);
            return 0;
        }
        finally
        {
            if (attached) AttachThreadInput(me, fg, false);
        }
    }
}
