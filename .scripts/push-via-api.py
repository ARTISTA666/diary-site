#!/usr/bin/env python3
"""通过 GitHub Git Data API 推送本地 git 仓库（绕过不可达的 github.com git 端点）。"""
import base64
import json
import os
import subprocess
import sys
import tempfile

OWNER = "ARTISTA666"
REPO = "diary-site"
BRANCH = "main"
EMAIL = f"{OWNER}@users.noreply.github.com"

def gh(*args: str) -> dict:
    r = subprocess.run(["gh", "api", *args], capture_output=True, text=True)
    if r.returncode != 0:
        print("gh api 失败:", r.stderr, file=sys.stderr)
        sys.exit(1)
    return json.loads(r.stdout)

def gh_raw(*args: str) -> str:
    r = subprocess.run(["gh", "api", *args], capture_output=True, text=True)
    if r.returncode != 0:
        print("gh api 失败:", r.stderr, file=sys.stderr)
        sys.exit(1)
    return r.stdout.strip()

# 1. 获取本地文件清单
files = subprocess.run(["git", "ls-files"], capture_output=True, text=True).stdout.splitlines()
print(f"共 {len(files)} 个文件")

# 2. 为每个文件创建 blob
tree_items = []
for i, f in enumerate(files, 1):
    with open(f, "rb") as fh:
        content = base64.b64encode(fh.read()).decode()
    sha = gh_raw(f"repos/{OWNER}/{REPO}/git/blobs",
                 "-f", "encoding=base64", "-f", f"content={content}", "--jq", ".sha")
    tree_items.append({"path": f, "mode": "100644", "type": "blob", "sha": sha})
    print(f"[{i}/{len(files)}] blob {f}")

# 3. 构建 tree
with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as t:
    json.dump({"tree": tree_items}, t)
    tree_file = t.name
tree_sha = gh_raw(f"repos/{OWNER}/{REPO}/git/trees",
                  "--input", tree_file, "--jq", ".sha")
print("tree:", tree_sha[:10])

# 4. 创建 commit（parent 为当前 HEAD）
head_sha = gh_raw(f"repos/{OWNER}/{REPO}/git/ref/heads/{BRANCH}", "--jq", ".object.sha")
print("HEAD:", head_sha[:10])
now = subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True).stdout.strip()
commit = {
    "message": "feat: 极简个人日记网站（Next.js 16 + Drizzle + Postgres）",
    "tree": tree_sha,
    "parents": [head_sha],
    "author": {"name": OWNER, "email": EMAIL, "date": now},
    "committer": {"name": OWNER, "email": EMAIL, "date": now},
}
with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as t:
    json.dump(commit, t)
    commit_file = t.name
commit_sha = gh_raw(f"repos/{OWNER}/{REPO}/git/commits",
                    "--input", commit_file, "--jq", ".sha")
print("commit:", commit_sha[:10])

# 5. 更新分支引用（PATCH，ref 已存在；-F 使 force 为布尔值）
gh(f"repos/{OWNER}/{REPO}/git/refs/heads/{BRANCH}", "-X", "PATCH",
   "-f", f"sha={commit_sha}", "-F", "force=true")
print("✅ 已更新 refs/heads/main =", commit_sha)

# 6. 验证
tree = gh(f"repos/{OWNER}/{REPO}/git/trees/{commit_sha}", "--jq", ".tree | length")
print(f"✅ 远端 tree 包含 {tree} 个条目")
