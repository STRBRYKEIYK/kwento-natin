Repair is appropriate. The root cause is `core.autocrlf` rewriting LF→CRLF on checkout, inflating paragraph counts by preserving `\r` through LF-based splits. Writing raw Git blob bytes via `git show HEAD:<path>` restores exact fixtures without touching app code or repo config — correct, minimal fix.

**One caveat:** if CI or another contributor re-checks out those files on Windows with `autocrlf=true`, the problem recurs. Consider adding a `.gitattributes` entry (`docs/*.txt text eol=lf`) to make the fix durable across all worktrees. Not blocking for this deploy, but worth a follow-up.

Deploy is safe to proceed.
