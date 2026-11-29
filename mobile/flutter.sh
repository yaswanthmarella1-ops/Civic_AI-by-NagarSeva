#!/bin/sh
# Run any Flutter command inside Docker (nothing to install on the computer).
#   ./mobile/flutter.sh test
#   ./mobile/flutter.sh build apk --release --dart-define=API_BASE=http://192.168.1.20:8000
# Caches (Dart packages, Gradle, Android SDK/NDK) are kept in Docker volumes so later builds are fast.
# Always the Intel (amd64) image: Android's CMake/NDK tools exist only for x86-64 Linux, so on Apple Silicon
# the arm64 image fails the release build ("rosetta error ... ld-linux-x86-64"). Docker runs it through Rosetta.
set -e
cd "$(dirname "$0")"
exec docker run --rm --platform linux/amd64 \
  -v "$PWD":/app -w /app \
  -v nagarseva-pub-cache:/root/.pub-cache \
  -v nagarseva-gradle:/root/.gradle \
  -v nagarseva-android-sdk-amd64:/opt/android-sdk-linux \
  -e PUB_CACHE=/root/.pub-cache \
  ghcr.io/cirruslabs/flutter:stable flutter "$@"
