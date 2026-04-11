import AuthenticationServices
import SwiftUI

/// Seven-step flow: cycle profile + symptom history + non-diagnostic framing.
/// Wire Sign in with Apple to your backend `/api/v1/auth/apple` with a verified identity token.
struct OnboardingFlowView: View {
    var onFinished: () -> Void

    @State private var step = 0
    @State private var cycleRegularity: String = "fairly regular"
    @State private var periodPain: Double = 5
    @State private var nonMenstrualPain: Double = 3
    @State private var giTags: Set<String> = []
    @State private var fertilityNote: String = ""

    private let giOptions = ["Bloating", "Nausea", "Bowel changes", "Bladder urgency"]

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ProgressView(value: Double(step + 1), total: 7)
                    .tint(.pink)
                    .padding()

                Group {
                    switch step {
                    case 0: stepWelcome
                    case 1: stepCycle
                    case 2: stepPeriodPain
                    case 3: stepNonMenstrualPain
                    case 4: stepGI
                    case 5: stepFertility
                    case 6: stepSignIn
                    default: stepWelcome
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                .padding()

                controls
            }
            .navigationTitle("Onboarding")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private var stepWelcome: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Welcome")
                .font(.largeTitle.bold())
            Text(
                "This app compares your experiences to anonymised data from people with confirmed endometriosis. "
                    + "It does not diagnose you. Results are phrased as whether you may want to speak to a specialist."
            )
            .font(.body)
            Text(
                "Many people wait years for answers; we help you organise symptoms for a clinical visit — not replace one."
            )
            .font(.subheadline)
            .foregroundStyle(.secondary)
        }
    }

    private var stepCycle: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Cycle profile")
                .font(.title2.bold())
            Text("How regular are your cycles (roughly)?")
            Picker("Regularity", selection: $cycleRegularity) {
                Text("Very regular").tag("very regular")
                Text("Fairly regular").tag("fairly regular")
                Text("Often irregular").tag("often irregular")
                Text("Unsure / peri-menopausal").tag("unsure")
            }
            .pickerStyle(.inline)
            Text("HealthKit: import last periods automatically (stub).")
                .font(.caption)
                .foregroundStyle(.secondary)
        }
    }

    private var stepPeriodPain: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Period pain")
                .font(.title2.bold())
            Text("Average period pain (NRS 0–10)")
            Slider(value: $periodPain, in: 0...10, step: 1)
            Text("Current: \(Int(periodPain)) / 10")
                .font(.headline)
        }
    }

    private var stepNonMenstrualPain: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Pain outside of bleeding days")
                .font(.title2.bold())
            Text("Pelvic or deep pain on non-period days (NRS 0–10)")
            Slider(value: $nonMenstrualPain, in: 0...10, step: 1)
            Text("Current: \(Int(nonMenstrualPain)) / 10")
                .font(.headline)
        }
    }

    private var stepGI: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Other symptoms")
                .font(.title2.bold())
            Text("Tags that flare around your cycle (select any)")
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 140))], spacing: 8) {
                ForEach(giOptions, id: \.self) { tag in
                    Toggle(tag, isOn: Binding(
                        get: { giTags.contains(tag) },
                        set: { on in
                            if on { giTags.insert(tag) } else { giTags.remove(tag) }
                        }
                    ))
                    .toggleStyle(.button)
                }
            }
        }
    }

    private var stepFertility: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Fertility & goals")
                .font(.title2.bold())
            Text("Optional note for your clinician (e.g. trying to conceive, avoiding hormones)")
            TextField("Optional", text: $fertilityNote, axis: .vertical)
                .textFieldStyle(.roundedBorder)
                .lineLimit(3 ... 6)
        }
    }

    private var stepSignIn: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Save & continue")
                .font(.title2.bold())
            Text(
                "Sign in with Apple stores a minimal account handle. "
                    + "JWTs should live in the Keychain and be sent as Bearer tokens to your API."
            )
            .font(.subheadline)
            .foregroundStyle(.secondary)

            SignInWithAppleButton(.signIn) { _ in
                // TODO: perform ASAuthorization, verify token server-side, store JWT in Keychain.
                onFinished()
            } onCompletion: { _ in
                // Handle error UI
            }
            .signInWithAppleButtonStyle(.black)
            .frame(height: 48)
            .clipShape(RoundedRectangle(cornerRadius: 12))

            Button("Skip for prototype (local only)") {
                onFinished()
            }
            .font(.footnote)
        }
    }

    private var controls: some View {
        HStack {
            if step > 0 {
                Button("Back") { step -= 1 }
            }
            Spacer()
            if step < 6 {
                Button("Next") { step += 1 }
                    .buttonStyle(.borderedProminent)
            }
        }
        .padding()
    }
}
