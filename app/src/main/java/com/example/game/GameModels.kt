package com.example.game

enum class GearMode(val code: String) {
    P("P"),
    R("R"),
    N("N"),
    D("D")
}

enum class VehicleType(
    val id: String,
    val titleRu: String,
    val subtitleRu: String
) {
    FERRARI("ferrari", "Ferrari 458 GT", "3D GLB • Задний привод • 8800 об/мин"),
    SEDAN("sedan", "Седан Краш-Тест", "Съёмные бамперы и капот • Мягкий кузов"),
    OFFROAD("offroad", "Внедорожник 4×4", "Полный привод • Длинноходная подвеска")
}

enum class MapType(
    val id: String,
    val titleRu: String,
    val subtitleRu: String
) {
    PROVING("proving", "Полигон Краш-Тест", "Стена удара, трамплины, гребёнка, пресс"),
    CANYON("canyon", "Горный Серпантин", "3D-рельеф, кочки, трамплин и валуны")
}

enum class CameraMode(val id: String, val labelRu: String) {
    CHASE("chase", "3-е лицо"),
    HOOD("hood", "Капот"),
    WHEEL("wheel", "Подвеска"),
    ORBIT("orbit", "Свободная");

    fun next(): CameraMode {
        val values = entries
        return values[(ordinal + 1) % values.size]
    }
}

data class TelemetryState(
    val speedKmh: Int = 0,
    val rpm: Int = 850,
    val maxRpm: Int = 8800,
    val gearMode: GearMode = GearMode.D,
    val autoGear: Int = 1,
    val damageTotal: Int = 0,
    val damageFront: Int = 0,
    val damageRear: Int = 0,
    val damageLeft: Int = 0,
    val damageRight: Int = 0,
    val engineHealth: Int = 100,
    val suspension: List<Float> = listOf(0.25f, 0.25f, 0.25f, 0.25f),
    val gForce: Float = 0f,
    val isWrecked: Boolean = false,
    val modelStatus: String = "loading"
)

data class ControlsState(
    val steer: Float = 0f,          // -1f..1f
    val gas: Float = 0f,            // 0f..1f
    val brake: Float = 0f,          // 0f..1f
    val handbrake: Boolean = false,
    val isSteeringActive: Boolean = false
)

data class GameUiState(
    val telemetry: TelemetryState = TelemetryState(),
    val controls: ControlsState = ControlsState(),
    val selectedVehicle: VehicleType = VehicleType.FERRARI,
    val selectedMap: MapType = MapType.PROVING,
    val cameraMode: CameraMode = CameraMode.CHASE,
    val isSlowMo: Boolean = false,
    val isSoundEnabled: Boolean = true,
    val suspensionStiffness: Float = 1.0f,
    val suspensionHeight: Float = 0.0f,
    val isEngineReady: Boolean = false,
    val engineError: String? = null,
    val showGarageSheet: Boolean = false,
    val showMapSheet: Boolean = false
)
