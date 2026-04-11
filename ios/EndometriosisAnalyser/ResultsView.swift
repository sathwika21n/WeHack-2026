import SwiftUI

/// Displays risk band + matched symptoms from `/api/v1/analyzer/analyze`.
struct ResultsView: View {
    @State private var band: String = "—"
    @State private var symptoms: [String] = []
    @State private var explanation: String = "Run analysis from this screen once your JWT and symptom vector pipeline are connected."
    @State private var loading = false
    @State private var error: String?

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    RiskBandCard(title: "Similarity band (non-diagnostic)", value: band)

                    VStack(alignment: .leading, spacing: 8) {
                        Text("Matched themes")
                            .font(.headline)
                        if symptoms.isEmpty {
                            Text("None yet").foregroundStyle(.secondary)
                        } else {
                            ForEach(symptoms, id: \.self) { s in
                                Text("• \(s)")
                            }
                        }
                    }

                    Text(explanation)
                        .font(.body)

                    if let error {
                        Text(error).foregroundStyle(.red)
                    }

                    Button {
                        Task { await runStubAnalysis() }
                    } label: {
                        if loading { ProgressView() } else { Text("Run prototype analysis") }
                    }
                    .buttonStyle(.borderedProminent)
                    .disabled(loading)

                    Text(
                        "You may want to speak to a specialist. This is not a diagnosis."
                    )
                    .font(.footnote)
                    .foregroundStyle(.secondary)
                }
                .padding()
            }
            .navigationTitle("Results")
        }
    }

    @MainActor
    private func runStubAnalysis() async {
        loading = true
        error = nil
        defer { loading = false }
        do {
            let token = try await AnalyserClient.shared.ensureToken()
            let res = try await AnalyserClient.shared.analyze(
                token: token,
                // Placeholder 5-D vector; replace with embedding from logs + onboarding.
                vector: [0.5, 0.5, 0.5, 0.5, 0.5]
            )
            band = res.riskBand.capitalized
            symptoms = res.matchedSymptoms
            explanation = res.explanationMarkdown
        } catch {
            self.error = error.localizedDescription
        }
    }
}

private struct RiskBandCard: View {
    var title: String
    var value: String

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title).font(.subheadline).foregroundStyle(.secondary)
            Text(value)
                .font(.largeTitle.bold())
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(RoundedRectangle(cornerRadius: 16).fill(Color.pink.opacity(0.12)))
    }
}

#Preview {
    ResultsView()
}
