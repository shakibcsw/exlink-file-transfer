const { withAppBuildGradle } = require("expo/config-plugins");

const CXX_BLOCK = `    externalNativeBuild {
        cmake {
            if (System.getProperty('os.name').toLowerCase(Locale.ROOT).contains('windows')) {
                buildStagingDirectory file("\${System.getProperty('user.home')}/.exlink-cxx")
            }
        }
    }`;

/**
 * Config plugin that configures a short CMake buildStagingDirectory on Windows
 * so Ninja/CMake object and codegen output paths stay below Windows MAX_PATH.
 */
module.exports = function withWindowsCxxDir(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== "groovy") {
      return mod;
    }

    const contents = mod.modResults.contents;
    if (contents.includes("buildStagingDirectory")) {
      return mod;
    }

    mod.modResults.contents = contents.replace(
      /(\bandroid\s*\{)/,
      `$1\n${CXX_BLOCK}`
    );

    return mod;
  });
};
