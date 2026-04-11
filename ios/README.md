# Endometriosis Analyser (SwiftUI)

Native iOS app: onboarding, daily log, results, MapKit finder, Keychain JWT client stubs.

## Open in Xcode (generated project)

The folder includes **`EndometriosisAnalyser.xcodeproj`**, created with [XcodeGen](https://github.com/yonaskolb/XcodeGen) from `project.yml`.

1. **Agree to the Xcode license** (once per Mac), if you have not already:

   ```bash
   sudo xcodebuild -license accept
   ```

2. Open the project:

   ```bash
   cd ios
   open EndometriosisAnalyser.xcodeproj
   ```

3. In Xcode, select your **Team** under **Signing & Capabilities** for the `EndometriosisAnalyser` target (personal team is fine for Simulator).

4. Choose an **iPhone Simulator** and press **Run** (⌘R).

5. Point `EndometriosisAnalyser/Services/APIConfiguration.swift` at your API (`http://127.0.0.1:8000` works in Simulator if the backend is running on the same Mac).

### Regenerate the Xcode project

If you change `project.yml` or Xcode gets out of sync:

```bash
brew install xcodegen   # or download a release from GitHub
cd ios
xcodegen generate
```

### Capabilities (when you need them)

Add in Xcode **Signing & Capabilities** as your Apple Developer setup allows:

- **Sign in with Apple**
- **HealthKit** (cycle import)
- Location is covered by generated usage strings for MapKit

The bundled `EndometriosisAnalyser.entitlements` is intentionally minimal so Simulator builds work without extra provisioning; add capabilities in Xcode and let it update entitlements.
