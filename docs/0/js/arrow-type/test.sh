#!/usr/bin/env bash
THIS="$(realpath "${BASH_SOURCE:-0}")";
HERE="$(dirname "$THIS")";
cd "$HERE"
bun test ./arrow-type.test.js
