#!/bin/sh
# Static preview build: the payment routes need a server, so they sit out of this build.
set -e
mv app/api /tmp/aa-api-aside
sed -i "s/dynamicParams = true/dynamicParams = false/" "app/look/[id]/page.tsx" "app/fabric/[id]/page.tsx"
trap 'mv /tmp/aa-api-aside app/api; sed -i "s/dynamicParams = false/dynamicParams = true/" "app/look/[id]/page.tsx" "app/fabric/[id]/page.tsx"' EXIT
PREVIEW=1 npx next build
