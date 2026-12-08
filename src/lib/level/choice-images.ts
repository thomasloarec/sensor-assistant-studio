// Static exports of the existing MK04/M04 and LS01 scenes, at 2× card resolution.
// Keep this module free of scene imports: the home page only preloads the images.
import position from "@/assets/sensor-choice/position.webp";
import float from "@/assets/sensor-choice/float.webp";

export const SENSOR_CHOICE_IMAGES = { position, float };
