export const popupSoundEffects = [
  { name: "ding", type: "sine", frequencies: [1046, 1318], noteInterval: 0.1, duration: 0.32, gain: 0.035 },
  { name: "error", type: "sawtooth", frequencies: [190, 110], noteInterval: 0.09, duration: 0.28, gain: 0.025 },
  { name: "beep", type: "sine", frequencies: [988], noteInterval: 0, duration: 0.075, gain: 0.035 },
  { name: "click", type: "square", frequencies: [1450], noteInterval: 0, duration: 0.028, gain: 0.02 },
  { name: "alert", type: "triangle", frequencies: [880, 660, 880], noteInterval: 0.1, duration: 0.34, gain: 0.03 }
]

export const antivirusSoundEffects = [
  { name: "antivirus-low", type: "triangle", frequencies: [130, 82], interval: 0.14, duration: 0.42 },
  { name: "antivirus-deep", type: "sine", frequencies: [112, 70], interval: 0.13, duration: 0.4 }
]

export const messengerSoundEffect = {
  type: "sine",
  frequencies: [740, 988],
  noteInterval: 0.12,
  duration: 0.35,
  gain: 0.12
}

export default popupSoundEffects