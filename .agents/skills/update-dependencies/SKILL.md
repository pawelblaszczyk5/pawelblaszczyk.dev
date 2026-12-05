---
name: update-dependencies
description: Use when asked to update project dependencies.
---

Follow the steps below in order when updating dependencies.

# Use `taze`

Taze is preconfigured to update npm dependencies, Node.js, the package manager, and GitHub Actions.

- Run `pnpm run update-dependencies` for interactive updates
- For non-interactive use, remove the `write` and `interactive` parameters from the script in the root `package.json`
- Taze also supports read-only scans and JSON output, which may be useful for automated analysis

Taze accounts for pnpm's `minimumReleaseAge` setting when listing available updates.

Review dependencies one by one. Find release notes and examine relevant changes across all versions between the currently installed and proposed versions.

Your responsibility goes beyond updating dependencies:

- Discover new features that could improve existing code. Report interesting features even when they aren't immediately useful to the project
- Discover any security vulnerabilities that were fixed by the update procedure
- Check whether new modules or features could replace another dependency or custom code in the repository (e.g., a new Effect module overlapping with a third-party package)
- Look for new ESLint rules, including rules enabled by default and optional rules worth enabling
- Identify breaking changes that would require substantial work and should be considered separately

Do not update the following dependencies due to known breaking changes or compatibility issues:

- Babel

# Update local Docker environment

Check `tooling/environment/docker-compose.yml` for newer versions of the images used by the local development environment.

# Ensure everything works

After upgrading, perform the necessary verification to ensure the application still works correctly.

- Run the CI script at a minimum. For small updates unlikely to affect runtime behavior, this may be sufficient
- For updates that could affect runtime behavior, also start the local application and verify that it works correctly
- If you're using a Claude model, consider delegating browser-based verification to Sol or Terra subagents. They can use computer-use tools to interact with the application in a local Chrome instance.
- Avoid actions that could incur costs

# Important notes

- When updating third-party GitHub Actions, notify the user that the new versions may need to be allowed in CI settings
- When updating Node.js, update its version across repository Dockerfiles and the shared Node.js ESLint configuration
- When updating Turborepo, update its version across repository Dockerfiles
- Effect patch releases may introduce breaking changes or new features in unstable modules, which this project uses extensively
- When updating local PostgreSQL, notify the user because production may also require an upgrade
- Report anything that couldn't be updated or verified
- When adopting new non-breaking library features, keep the dependency update and feature adoption in separate commits. Make any necessary implementation changes for the adopted features
- When updating patched dependencies, inspect why each patch was introduced and whether the upstream release addresses the original issue. Determine whether the patch should be removed, updated, or retained

# Report

The final report must include, for each dependency with notable changes:

- Breaking or behavior changes and their impact on the repository
- All new features, grouped by area, including those not relevant to the project
- Replacement opportunities for existing dependencies or custom code
