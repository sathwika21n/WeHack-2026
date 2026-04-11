import MapKit
import SwiftUI

/// MapKit-first finder; optionally merge with Google Places via your FastAPI `/api/v1/places/gynecologists`.
struct GynecologistMapView: View {
    @State private var position: MapCameraPosition = .region(
        MKCoordinateRegion(
            center: CLLocationCoordinate2D(latitude: 51.5, longitude: -0.12),
            span: MKCoordinateSpan(latitudeDelta: 0.2, longitudeDelta: 0.2)
        )
    )

    var body: some View {
        NavigationStack {
            Map(position: $position) {
                UserAnnotation()
            }
            .mapStyle(.standard(elevation: .realistic))
            .navigationTitle("Gynaecologists")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button("Recenter") {
                        // Wire CLLocationManager + your Places-backed annotations.
                    }
                }
            }
        }
    }
}

#Preview {
    GynecologistMapView()
}
