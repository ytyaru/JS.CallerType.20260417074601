#!/usr/bin/env bash
THIS="$(realpath "${BASH_SOURCE:-0}")";
HERE="$(dirname "$THIS")";
cd "$HERE"
bun test ./signature-parser.test.js
