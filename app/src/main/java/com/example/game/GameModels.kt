package com.example.game

enum class GearMode(val code: String) {
    P("P"),
    R("R"),
    N("N"),
    D("D")
}

enum class ControlMode(
    val id: String,
    val engineMode: String,
    val useArrows: Boolean,
    val isSimpleDrive: Boolean,
    val labelRu: String,
    val shortRu: String,
    val descRu: String
) {
    WHEEL_COMPLEX(
        id = "wheel_complex",
        engineMode = "complex",
        useArrows = false,
        isSimpleDrive = false,
        labelRu = "Руль + АКПП",
        shortRu = "РУЛЬ·АКПП",
        descRu = "Руль, коробка P/R/N/D, тормоз и газ"
    ),
    WHEEL_SIMPLE(
        id = "wheel_simple",
        engineMode = "simple",
        useArrows = false,
        isSimpleDrive = true,
        labelRu = "Руль + Газ/Назад",
        shortRu = "РУЛЬ·ПРОСТ",
        descRu = "Руль, газ и движение назад"
    ),
    ARROWS_SIMPLE(
        id = "arrows_simple",
        engineMode = "simple",
        useArrows = true,
        isSimpleDrive = true,
        labelRu = "Стрелки + Газ/Назад",
        shortRu = "◀▶·ПРОСТ",
        descRu = "Стрелки право/лево, газ и назад"
    ),
    ARROWS_COMPLEX(
        id = "arrows_complex",
        engineMode = "complex",
        useArrows = true,
        isSimpleDrive = false,
        labelRu = "Стрелки + АКПП",
        shortRu = "◀▶·АКПП",
        descRu = "Стрелки право/лево и коробка P/R/N/D"
    );

    fun next(): ControlMode {
        val list = entries
        return list[(ordinal + 1) % list.size]
    }
}

enum class EngineStage(val code: String, val labelRu: String) {
    OK("OK", "НОРМА"),
    MIN("MIN", "МИНИМУМ"),
    MID("MID", "СРЕДНЕ"),
    CRIT("CRIT", "КРИТИЧНЫЙ");

    companion object {
        fun fromCode(code: String): EngineStage =
            entries.firstOrNull { it.code.equals(code, ignoreCase = true) } ?: OK
    }
}

enum class VehicleType(
    val id: String,
    val titleRu: String,
    val subtitleRu: String
) {
    MODULAR("modular", "Спорт-Седан V8 (Детальный)", "25+ партов • Мотор V8 под капотом • Двери, крылья, спойлер"),
    FERRARI("ferrari", "Ferrari 458 GT (3D)", "3D GLB • Глубокая деформация • Задний привод • 8800 об/мин"),
    DRIFT("drift", "Дрифт-Купе GT (3D)", "3D GLB • Низкий центр тяжести • Турбо и острый дрифт"),
    TRUCK("truck", "Грузовик-Фургон 4.6Т (3D)", "3D GLB • 4.6 тонны • Мощный таран и мягкая кабина"),
    SEDAN("sedan", "Седан Краш-Тест", "Съёмные бамперы и капот • Мягкий кузов"),
    OFFROAD("offroad", "Внедорожник 4×4", "Полный привод • 4.1 тонны • Длинноходная подвеска")
}

enum class MapType(
    val id: String,
    val titleRu: String,
    val subtitleRu: String
) {
    PROVING("proving", "Полигон Краш-Тест", "Стена удара, ангар, трамплины, гребёнка, пресс"),
    LOOP("loop", "Кольцевая трасса", "Зацикленное шоссе 950 м • Отбойники, фонари и повороты"),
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
    val maxRpm: Int = 7600,
    val gearMode: GearMode = GearMode.D,
    val autoGear: Int = 1,
    val damageTotal: Int = 0,
    val damageFront: Int = 0,
    val damageRear: Int = 0,
    val damageLeft: Int = 0,
    val damageRight: Int = 0,
    val engineHealth: Int = 100,
    val engineStage: EngineStage = EngineStage.OK,
    val brakeTemp: Int = 0,
    val radiatorLeak: Boolean = false,
    val flatTires: Int = 0,
    val brokenLights: Int = 0,
    val gearboxSlip: Boolean = false,
    val suspension: List<Float> = listOf(0.25f, 0.25f, 0.25f, 0.25f),
    val gForce: Float = 0f,
    val gLat: Float = 0f,
    val gLong: Float = 0f,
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
    val selectedVehicle: VehicleType = VehicleType.MODULAR,
    val selectedMap: MapType = MapType.PROVING,
    val cameraMode: CameraMode = CameraMode.CHASE,
    val controlMode: ControlMode = ControlMode.WHEEL_COMPLEX,
    val isSlowMo: Boolean = false,
    val isSoundEnabled: Boolean = true,
    val isNightMode: Boolean = false,
    val isHeadlightsOn: Boolean = true,
    val suspensionStiffness: Float = 1.0f,
    val suspensionHeight: Float = 0.0f,
    val isEngineReady: Boolean = false,
    val engineError: String? = null,
    val showGarageSheet: Boolean = false,
    val showMapSheet: Boolean = false
)
