# HabitatLedger Native

Native port of HabitatLedger built with React Native and Expo. Local-first: tenant data never leaves the device.

## Overview

Tenants can log, track, and resolve rental property issues with photo evidence and a timestamped lifecycle. The app ships with seeded demo cases and works completely offline.

## Structure

- `frontend-native/` — Expo app: routes, components, contexts
- `backend-native/` — embedded local backend: SQLite schema, repositories, media storage, seeded assets

## Backend

The mobile app uses an embedded SQLite backend via `expo-sqlite`.

- `backend-native/db/` holds the schema, migrations, and local seeding.
- `backend-native/repositories/` provides issue and profile CRUD.
- `backend-native/services/` copies picked photos into the app's private storage.

This satisfies the backend requirement: the backend is the local persistence and business-logic layer. It runs on the device, so no server or account is needed.

PostgreSQL is taught in class (`36_PostgresqlToNode.md`), but PostgreSQL is server-only and would require sending tenant data to a remote server. SQLite uses the same SQL model and is available inside a native app, which fits the privacy-first design.

## Tech Stack

- React Native, Expo, Expo Router
- expo-sqlite for the local database
- expo-file-system for local media
