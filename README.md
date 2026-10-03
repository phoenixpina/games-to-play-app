# Git Command Guide

Git is a version-control tool that tracks changes to files. It allows you to save versions of a project, work with branches, and share code with others through services such as GitHub.

## `git add`

The `git add` command prepares changes to be included in the next commit. This preparation area is called the staging area.

### Add one file

```bash
git add README.md
```

### Add all changed files

```bash
git add .
```

### Add all changes, including deleted files

```bash
git add -A
```

---

## `git commit`

The `git commit` command saves staged changes as a version in your local repository.

```bash
git commit -m "Added Git command guide"
```

---

## `git push`

The `git push` command uploads local commits to a remote repository such as GitHub.

```bash
git push
```

### Push a specific branch

```bash
git push origin main
```

Here, `origin` is the remote repository name and `main` is the branch name.

### Push a branch for the first time

```bash
git push -u origin main
```

The `-u` flag sets the upstream branch. After using it once, you can usually use `git push` by itself.

### Push all branches

```bash
git push --all
```

---

## `git pull`

The `git pull` command downloads new commits from a remote repository and combines them with your local branch.

```bash
git pull
```

### Pull from a specific branch

```bash
git pull origin main
```

### Pull using rebase

```bash
git pull --rebase
```

This places your local commits after the newly downloaded commits and can create a cleaner history.

---

## Changing the Origin URL

`origin` is the nickname Git gives to the remote repository that your local repository is connected to.

### View remote URLs

```bash
git remote -v
```

### Change the origin URL

```bash
git remote set-url origin git@github.com:USERNAME/REPOSITORY.git
```

### Add an origin if one does not exist

```bash
git remote add origin git@github.com:USERNAME/REPOSITORY.git
```

---

## `git stash`

The `git stash` command temporarily stores changes that have not been committed. This allows you to switch branches or pull changes without committing unfinished work.

### Save current changes

```bash
git stash
```

### Save changes with a description

```bash
git stash push -m "Work in progress on login page"
```

### View saved stashes

```bash
git stash list
```

### Reapply the newest stash and remove it from the stash list

```bash
git stash pop
```

### Reapply a stash but keep it in the stash list

```bash
git stash apply
```

### Delete a specific stash

```bash
git stash drop stash@{0}
```

### Delete all stashes

```bash
git stash clear
```

Be careful with `git stash clear` because it deletes all saved stashes.

---

## `git revert`

The `git revert` command creates a new commit that reverses the changes from an earlier commit. It is usually a safe way to undo changes that have already been pushed.

### Revert a commit

```bash
git revert COMMIT-ID
```

---

## `git reset`

The `git reset` command moves the current branch to an earlier commit. It can also change what is staged or remove local changes.

### Soft reset

```bash
git reset --soft HEAD~1
```

Moves back one commit but keeps the changes staged.

### Mixed reset

```bash
git reset HEAD~1
```

Moves back one commit and keeps the changes in the files, but unstages them. This is the default type of reset.

### Hard reset

```bash
git reset --hard HEAD~1
```

Moves back one commit and discards the changes from that commit in the working files.

Be very careful with `--hard` because it can permanently remove uncommitted work.

`HEAD~1` means the commit immediately before the current commit.

---

## `git log`

The `git log` command displays the commit history.

### Show the full commit history

```bash
git log
```

### Show compact commits

```bash
git log --oneline
```

### Show a graph of all branches

```bash
git log --oneline --graph --all
```

A useful general command is:

```bash
git log --oneline --graph --decorate --all
```

---

## `git diff`

The `git diff` command shows differences between versions of files.

### Show unstaged changes

```bash
git diff
```

This shows changes that have been made but not staged.

### Show staged changes

```bash
git diff --staged
```

This shows changes that have been added with `git add`.

### Show all changes since the last commit

```bash
git diff HEAD
```

### Show a summary of changed files

```bash
git diff --stat
```

---

## `git show`

The `git show` command displays information about a specific commit.

### Show the most recent commit

```bash
git show
```

### Show a specific commit

```bash
git show COMMIT-ID
```

---

## Helpful Supporting Commands

### Check the repository status

```bash
git status
```

This shows changed files, staged files, the current branch, and whether the local branch is ahead of or behind the remote branch.

### View the current branch

```bash
git branch
```

### Switch branches

```bash
git switch main
```

### Create and switch to a new branch

```bash
git switch -c feature-name
```

---

## Example Workflow

```bash
git pull
git status
git add .
git commit -m "Updated project files"
git push
```

This downloads the newest changes, checks the repository, stages local changes, saves them in a commit, and uploads the commit to GitHub.