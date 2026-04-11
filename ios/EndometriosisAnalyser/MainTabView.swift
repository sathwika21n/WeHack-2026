import SwiftUI

struct MainTabView: View {
    var body: some View {
        TabView {
            DailyLogView()
                .tabItem { Label("Log", systemImage: "calendar") }

            ResultsView()
                .tabItem { Label("Results", systemImage: "waveform.path.ecg") }

            GynecologistMapView()
                .tabItem { Label("Find care", systemImage: "map") }

            SettingsPlaceholderView()
                .tabItem { Label("Settings", systemImage: "gearshape") }
        }
    }
}

private struct SettingsPlaceholderView: View {
    var body: some View {
        NavigationStack {
            List {
                Section("Security") {
                    Text("Face ID / Touch ID gate before showing results (wire LocalAuthentication).")
                }
                Section("Data") {
                    Text("Export or delete account — connect to your FastAPI + Postgres policies.")
                }
            }
            .navigationTitle("Settings")
        }
    }
}

#Preview {
    MainTabView()
}
