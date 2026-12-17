// Expo's config only. Exact keeps its own manifest in app.json.
// Custom build steps are in .eas/build/. Do not run expo prebuild.
//
// Real ids are environment variables, never committed:
//   IOS_BUNDLE_ID     reverse-DNS id, default com.aidanpotts.todolistclaudeduet until rename
//   APPLE_TEAM_ID     10-character Apple team id, only after the user enrolls
//   EAS_PROJECT_ID    from `eas init`, written by the agent into EAS, not git
//   EXPO_OWNER        Expo account name, optional
//   EXPO_SLUG         URL slug on expo.dev, default todo-list-claude-duet

const bundleIdentifier = process.env.IOS_BUNDLE_ID || "com.aidanpotts.todolistclaudeduet";
const slug = process.env.EXPO_SLUG || "todo-list-claude-duet";
const projectId = process.env.EAS_PROJECT_ID || "";

module.exports = {
  name: "Todo List - Claude Duet",
  slug,
  ...(process.env.EXPO_OWNER ? { owner: process.env.EXPO_OWNER } : {}),
  version: "1.0.0",
  orientation: "any",
  icon: "./assets/icon.png",
  userInterfaceStyle: "dark",
  ios: {
    bundleIdentifier,
    supportsTablet: true,
    ...(process.env.APPLE_TEAM_ID ? { appleTeamId: process.env.APPLE_TEAM_ID } : {}),
  },
  ...(projectId
    ? {
        extra: {
          eas: { projectId },
        },
      }
    : {}),
};
