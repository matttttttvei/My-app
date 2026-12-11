package com.example.game

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import org.json.JSONObject
import kotlin.math.abs

class GameViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(GameUiState())
    val uiState: StateFlow<GameUiState> = _uiState.asStateFlow()

    init {
        viewModelScope.launch {
            while (isActive) {
                delay(16L)
                val ctrl = _uiState.value.controls
                if (!ctrl.isSteeringActive && abs(ctrl.steer) > 0.004f) {
                    val returned = ctrl.steer * 0.78f
                    val nextSteer = if (abs(returned) < 0.012f) 0f else returned
                    _uiState.update { state ->
                        state.copy(controls = state.controls.copy(steer = nextSteer))
                    }
                }
            }
        }
    }

    fun onSteerChanged(value: Float, active: Boolean) {
        val clamped = value.coerceIn(-1f, 1f)
        _uiState.update { state ->
            state.copy(
                controls = state.controls.copy(
                    steer = clamped,
                    isSteeringActive = active
                )
            )
        }
    }

    fun onGasChanged(value: Float) {
        val clamped = value.coerceIn(0f, 1f)
        _uiState.update { state ->
            state.copy(controls = state.controls.copy(gas = clamped))
        }
    }

    fun onBrakeChanged(value: Float) {
        val clamped = value.coerceIn(0f, 1f)
        _uiState.update { state ->
            state.copy(controls = state.controls.copy(brake = clamped))
        }
    }

    fun onHandbrakeChanged(pressed: Boolean) {
        _uiState.update { state ->
            state.copy(controls = state.controls.copy(handbrake = pressed))
        }
    }

    fun onGearModeSelected(mode: GearMode) {
        _uiState.update { state ->
            state.copy(telemetry = state.telemetry.copy(gearMode = mode))
        }
    }

    fun onVehicleSelected(vehicle: VehicleType) {
        _uiState.update { state ->
            state.copy(
                selectedVehicle = vehicle,
                showGarageSheet = false
            )
        }
    }

    fun onMapSelected(map: MapType) {
        _uiState.update { state ->
            state.copy(
                selectedMap = map,
                showMapSheet = false
            )
        }
    }

    fun cycleCamera(): CameraMode {
        val next = _uiState.value.cameraMode.next()
        _uiState.update { it.copy(cameraMode = next) }
        return next
    }

    fun setControlMode(mode: ControlMode) {
        _uiState.update { state ->
            state.copy(
                controlMode = mode,
                telemetry = if (mode == ControlMode.SIMPLE) {
                    state.telemetry.copy(gearMode = GearMode.D)
                } else {
                    state.telemetry
                }
            )
        }
    }

    fun toggleControlMode(): ControlMode {
        val next = if (_uiState.value.controlMode == ControlMode.COMPLEX) {
            ControlMode.SIMPLE
        } else {
            ControlMode.COMPLEX
        }
        setControlMode(next)
        return next
    }

    fun toggleSlowMo(): Boolean {
        val next = !_uiState.value.isSlowMo
        _uiState.update { it.copy(isSlowMo = next) }
        return next
    }

    fun toggleSound(): Boolean {
        val next = !_uiState.value.isSoundEnabled
        _uiState.update { it.copy(isSoundEnabled = next) }
        return next
    }

    fun toggleNightMode(): Boolean {
        val next = !_uiState.value.isNightMode
        _uiState.update {
            it.copy(
                isNightMode = next,
                isHeadlightsOn = if (next) true else it.isHeadlightsOn
            )
        }
        return next
    }

    fun toggleHeadlights(): Boolean {
        val next = !_uiState.value.isHeadlightsOn
        _uiState.update { it.copy(isHeadlightsOn = next) }
        return next
    }

    fun updateSuspensionTuning(stiffness: Float, height: Float) {
        _uiState.update {
            it.copy(
                suspensionStiffness = stiffness.coerceIn(0.55f, 1.65f),
                suspensionHeight = height.coerceIn(-0.08f, 0.24f)
            )
        }
    }

    fun setGarageSheetVisible(visible: Boolean) {
        _uiState.update { it.copy(showGarageSheet = visible, showMapSheet = false) }
    }

    fun setMapSheetVisible(visible: Boolean) {
        _uiState.update { it.copy(showMapSheet = visible, showGarageSheet = false) }
    }

    fun onEngineError(message: String) {
        _uiState.update { state ->
            state.copy(engineError = message)
        }
    }

    fun onRetryEngine() {
        _uiState.update { state ->
            state.copy(isEngineReady = false, engineError = null)
        }
    }

    fun onTelemetryJson(jsonStr: String) {
        try {
            val obj = JSONObject(jsonStr)
            val gearCode = obj.optString("gearMode", "D")
            val gearMode = GearMode.entries.firstOrNull { it.code == gearCode } ?: GearMode.D
            val suspArr = obj.optJSONArray("susp")
            val susp = if (suspArr != null && suspArr.length() == 4) {
                List(4) { i -> suspArr.optDouble(i, 0.25).toFloat().coerceIn(0f, 1f) }
            } else {
                listOf(0.25f, 0.25f, 0.25f, 0.25f)
            }
            val status = obj.optString("modelStatus", "ready")
            val engineStage = EngineStage.fromCode(obj.optString("engineStage", "OK"))

            _uiState.update { state ->
                state.copy(
                    isEngineReady = true,
                    engineError = null,
                    telemetry = TelemetryState(
                        speedKmh = obj.optInt("speedKmh", 0),
                        rpm = obj.optInt("rpm", 850),
                        maxRpm = obj.optInt("maxRpm", 7600),
                        gearMode = gearMode,
                        autoGear = obj.optInt("autoGear", 1),
                        damageTotal = obj.optInt("damageTotal", 0),
                        damageFront = obj.optInt("damageFront", 0),
                        damageRear = obj.optInt("damageRear", 0),
                        damageLeft = obj.optInt("damageLeft", 0),
                        damageRight = obj.optInt("damageRight", 0),
                        engineHealth = obj.optInt("engineHealth", 100),
                        engineStage = engineStage,
                        brakeTemp = obj.optInt("brakeTemp", 0),
                        radiatorLeak = obj.optBoolean("radiatorLeak", false),
                        flatTires = obj.optInt("flatTires", 0),
                        brokenLights = obj.optInt("brokenLights", 0),
                        gearboxSlip = obj.optBoolean("gearboxSlip", false),
                        suspension = susp,
                        gForce = obj.optDouble("gForce", 0.0).toFloat(),
                        gLat = obj.optDouble("gLat", 0.0).toFloat(),
                        gLong = obj.optDouble("gLong", 0.0).toFloat(),
                        isWrecked = obj.optBoolean("isWrecked", false),
                        modelStatus = status
                    )
                )
            }
        } catch (_: Exception) {
            // Ignore malformed telemetry packet
        }
    }
}
