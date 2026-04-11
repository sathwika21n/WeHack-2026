import SwiftUI

/// Daily symptom logger: NRS pain + tag chips. Map selections to your backend symptom vector / embedding.
struct DailyLogView: View {
    @State private var pain = 4.0
    @State private var tags: Set<String> = []
    private let options = ["Cramping", "Back pain", "Fatigue", "Headache", "Bloating", "Spotting"]

    var body: some View {
        NavigationStack {
            Form {
                Section("Today’s pain (NRS 0–10)") {
                    Slider(value: $pain, in: 0...10, step: 1)
                    Text("\(Int(pain)) / 10")
                        .font(.title3.monospacedDigit())
                }
                Section("Symptom tags") {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 120))], spacing: 8) {
                        ForEach(options, id: \.self) { tag in
                            Toggle(tag, isOn: Binding(
                                get: { tags.contains(tag) },
                                set: { on in
                                    if on { tags.insert(tag) } else { tags.remove(tag) }
                                }
                            ))
                            .toggleStyle(.button)
                        }
                    }
                    .padding(.vertical, 4)
                }
                Section {
                    Button("Save entry (local stub)") {
                        // POST /symptom-logs when the API is wired + JWT from Keychain.
                    }
                }
            }
            .navigationTitle("Daily log")
        }
    }
}

#Preview {
    DailyLogView()
}
