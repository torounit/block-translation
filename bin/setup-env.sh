#!/usr/bin/env bash
# Prepares the wp-env site for verification. Runs inside the cli container.
set -euo pipefail

# Base language is Japanese; en_US is always available.
wp language core install ja
wp site switch-language ja

wp rewrite structure '/%postname%/' --hard
wp theme activate mytheme
wp plugin activate block-translation bogo create-block-theme
