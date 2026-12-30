#!/bin/sh
# Builds the site and puts it on https://shikigami.leeguoo.com. --dry-run uploads nothing.
set -e
cd "$(dirname "$0")"
bun build.ts
wrangler-accounts --profile leeguooooo-oauth deploy "$@"

# Tell Bing and the other IndexNow search engines. A failure here does not undo what is published.
case " $* " in *" --dry-run "*) exit 0 ;; esac
site=shikigami.leeguoo.com
key=$(basename "$(ls dist/????????????????????????????????.txt)" .txt)
curl -s -m 20 -o /dev/null -w 'IndexNow: %{http_code}\n' https://api.indexnow.org/indexnow -H 'Content-Type: application/json; charset=utf-8' \
  -d "{\"host\":\"$site\",\"key\":\"$key\",\"urlList\":[\"https://$site/\",\"https://$site/en/\",\"https://$site/ja/\",\"https://$site/es/\",\"https://$site/ko/\"]}" || echo 'IndexNow: no answer'
