#!/usr/bin/env bash
# Switch every canonical / Open Graph / sitemap URL to your custom domain.
# Usage:  bash scripts/set-domain.sh https://bilalahmer.com
set -e
NEW="${1:?Give the new site URL, e.g. https://bilalahmer.com}"
NEW="${NEW%/}"
OLD="https://bilalahmer-iota.vercel.app"
for f in index.html robots.txt sitemap.xml; do
  sed -i.bak "s#${OLD}#${NEW}#g" "$f" && rm -f "$f.bak"
done
echo "Done. URLs now point to ${NEW}. Commit and push to redeploy."
