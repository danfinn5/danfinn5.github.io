#!/usr/bin/env bash
# Explicit release only. Run from a reviewed, clean source checkout.
set -euo pipefail
if [[ $# != 2 || ! "${2:-}" =~ ^[0-9a-f]{64}$ ]]; then
  echo 'Use --stage-public or --publish and the reviewed build SHA-256. Both push public files.' >&2
  exit 2
fi
case "$1" in
  --stage-public) target=portfolio-staging ;;
  --publish) target=portfolio-public ;;
  *) echo 'Unknown release target.' >&2; exit 2 ;;
esac
cd "$(git rev-parse --show-toplevel)"
if [[ -n "$(git status --porcelain --ignore-submodules=all)" ]]; then
  echo 'Commit or set aside pending changes before releasing.' >&2
  exit 1
fi
source_sha=$(git rev-parse HEAD)
remote=$(git remote get-url origin)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
python3 deploy/public.py "$work/public" "$2"
git init -q -b "$target" "$work"
git -C "$work" remote add origin "$remote"
# Keep release history without checking out old assets, submodules or build files.
current=$(git -C "$work" ls-remote --heads origin "refs/heads/$target")
if [[ -n "$current" ]]; then
  git -C "$work" fetch -q --depth=1 origin "refs/heads/$target"
  git -C "$work" reset --soft FETCH_HEAD
fi
git -C "$work" -c core.autocrlf=false add -f -- public
if git -C "$work" diff --cached --quiet; then
  echo 'Public content is unchanged.'
  exit 0
fi
git -C "$work" -c user.name="$(git config user.name)" -c user.email="$(git config user.email)" \
  commit -q -m "Release public portfolio from $source_sha"
git -C "$work" push origin "HEAD:refs/heads/$target"
