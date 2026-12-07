import { CameraView, useCameraPermissions } from "expo-camera";
import { Lightbulb } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  type StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ViewStyle,
} from "react-native";
import Button from "./button";

// La torche passe par la caméra arrière : un aperçu minuscule et invisible reste ouvert,
// et la torche ne s'allume qu'une fois la caméra prête.
export default function TorchButton({
  buttonStyle,
}: {
  buttonStyle?: StyleProp<ViewStyle>;
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [isTorchOn, setIsTorchOn] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const granted = permission?.granted === true;

  return (
    <View style={styles.wrapper}>
      <Modal transparent visible={permission !== null && !granted}>
        <View style={styles.container}>
          <View style={styles.center}>
            <Text style={styles.permissionText}>{t("torch_access")}</Text>
            <TouchableOpacity
              style={styles.permissionButton}
              onPress={requestPermission}
            >
              <Text style={styles.permissionButtonText}>{t("retry")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Dans l'écran : Android ne démarre pas une caméra placée hors de la fenêtre. */}
      {granted && (
        <CameraView
          style={styles.hiddenCamera}
          facing="back"
          enableTorch={cameraReady && isTorchOn}
          onCameraReady={() => setCameraReady(true)}
          pointerEvents="none"
        />
      )}

      <Button
        disabled={!granted}
        mainText={t("light")}
        onPress={() => setIsTorchOn((on) => !on)}
        icon={<Lightbulb color="#7DD3FC" size={21} />}
        active={isTorchOn}
        style={[styles.button, buttonStyle]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  button: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  center: {
    width: "80%",
    height: "80%",
    backgroundColor: "#000",
    borderRadius: 10,
    overflow: "hidden",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  permissionText: {
    textAlign: "center",
    color: "#8e8e93",
    marginBottom: 20,
    fontSize: 14,
    lineHeight: 20,
  },
  permissionButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  permissionButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  // Un pixel, derrière le bouton : invisible mais bien dans la fenêtre.
  hiddenCamera: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 1,
    height: 1,
    opacity: 0.01,
  },
});
