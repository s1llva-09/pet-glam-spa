#!/bin/sh
# Vercel build step. The deployment only carries this script, vercel.json and the API;
# the site (dist/) and its photos and videos (media/) come from the GitHub repo at the commit in site.ref.
set -e
REF=$(cat site.ref)
rm -rf /tmp/site dist && mkdir -p /tmp/site dist
curl -fsSL "https://codeload.github.com/s1llva-09/pet-glam-spa/tar.gz/$REF" | tar -xz --strip-components=1 -C /tmp/site
cp -R /tmp/site/dist/. dist/
rm -rf dist/media && cp -R /tmp/site/media dist/media
echo "Site from commit $REF: $(find dist -name '*.html' | wc -l) pages, $(find dist/media -type f | wc -l) media files"
