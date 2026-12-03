# monster.work cluster profiles (ADR-0021)

One zeroshot cluster config per archetype, shipped with the app so `--config` works standalone:

| profile   | zeroshot 7.0.1 base template | change                                   |
| --------- | ---------------------------- | ---------------------------------------- |
| `chore`   | `single-worker`              | `params.task_type.default = "TASK"`      |
| `feature` | `worker-validator`           | `params.task_type.default = "TASK"`      |
| `bugfix`  | `debug-workflow`             | none (every param already has a default) |

The base templates under zeroshot's `cluster-templates/base-templates/` are written to be
driven by its conductor, which supplies `task_type`; behind a bare `--config` they fail with
`Missing required params: task_type`. These copies carry that one default. Source: zeroshot
7.0.1 (`@the-open-engine/zeroshot`, MIT). A person's `$MONSTER_WORK_HOME/profiles/<name>.json`
always wins over these — see `profileConfigArg` in `src/lib/server/zeroshot.ts`.
