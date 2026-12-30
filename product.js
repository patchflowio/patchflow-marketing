// Read-only extracts from the PatchFlow application, revision 759a5dfc5e27276b0f472474981e01962ae62ede.
// Keep the universe rollover rules and connector names in sync with the application.
'use strict';
const PatchPreview = (() => {
const FULL = 512
const whole = (value) => { const n = Number(String(value ?? '').trim()); return Number.isInteger(n) && n > 0 ? n : null }

function runFrom(universes, start, size, count) {
  const order = [...(universes || [])].sort((a, b) => a.number - b.number)
  let at = order.findIndex((item) => item.id === start?.universe_id)
  let address = whole(start?.dmx_address)
  if (at < 0 || !address) return Array.from({ length: count }, () => null)
  return Array.from({ length: count }, () => {
    if (at < order.length && address + size - 1 > FULL) { at += 1; address = 1 }
    if (at >= order.length || size > FULL) return null
    const spot = { universe_id: order[at].id, dmx_address: address }
    address += size
    return spot
  })
}


const SIGNAL_FORMATS = {
  sdi_3g: { label: '3G-SDI', color: 'var(--accent-hover)', connector: 'BNC' },
  sdi_6g: { label: '6G-SDI', color: 'var(--accent)', connector: 'BNC' },
  sdi_12g: { label: '12G-SDI', color: 'var(--accent)', connector: 'BNC' },
  sdi_hd: { label: 'HD-SDI', color: 'var(--accent-hover)', connector: 'BNC' },
  hdmi: { label: 'HDMI', color: 'var(--orange)', connector: 'HDMI' },
  hdmi_4k: { label: 'HDMI 4K', color: 'var(--orange)', connector: 'HDMI' },
  ndi: { label: 'NDI', color: 'var(--green2)', connector: 'Network' },
  ndi_hx: { label: 'NDI HX', color: 'var(--green2)', connector: 'Network' },
  rtmp: { label: 'RTMP', color: 'var(--red)', connector: 'Network' },
  srt: { label: 'SRT', color: 'var(--red)', connector: 'Network' },
  displayport: { label: 'DisplayPort', color: 'var(--violet)', connector: 'DP' },
  usb: { label: 'USB', color: 'var(--muted)', connector: 'USB' },
  rs422: { label: 'RS-422', color: 'var(--text-secondary)', connector: 'DB9' },
  other: { label: 'Other', color: 'var(--hint)', connector: 'Other' },
}


function getSignalFormat(format) {
  return SIGNAL_FORMATS[format] || SIGNAL_FORMATS.other
}


const devices = [
  {
    "brand": "Sony",
    "model": "PXW-Z150",
    "outputs": [
      {
        "id": "sdi_out",
        "label": "SDI Out",
        "type": "sdi_3g"
      },
      {
        "id": "hdmi_out",
        "label": "HDMI Out",
        "type": "hdmi"
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "URSA Broadcast G2",
    "outputs": [
      {
        "id": "sdi_out_1",
        "label": "SDI Out 1",
        "type": "sdi_3g"
      },
      {
        "id": "sdi_out_2",
        "label": "SDI Out 2",
        "type": "sdi_3g"
      },
      {
        "id": "hdmi_out",
        "label": "HDMI Out",
        "type": "hdmi"
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "Studio Camera 4K Plus",
    "outputs": [
      {
        "id": "sdi_out",
        "label": "SDI Out",
        "type": "sdi_3g"
      },
      {
        "id": "hdmi_out",
        "label": "HDMI Out",
        "type": "hdmi"
      }
    ]
  },
  {
    "brand": "Fomako",
    "model": "FOM-20X-SDI",
    "outputs": [
      {
        "id": "sdi_out",
        "label": "SDI Out",
        "type": "sdi_3g"
      },
      {
        "id": "hdmi_out",
        "label": "HDMI Out",
        "type": "hdmi"
      }
    ]
  },
  {
    "brand": "PTZOptics",
    "model": "Move 4K (20x SDI)",
    "outputs": [
      {
        "id": "sdi_out",
        "label": "SDI Out",
        "type": "sdi_3g"
      },
      {
        "id": "hdmi_out",
        "label": "HDMI Out",
        "type": "hdmi"
      },
      {
        "id": "ndi_hx",
        "label": "NDI HX",
        "type": "ndi_hx"
      }
    ]
  },
  {
    "brand": "Sony",
    "model": "FR7",
    "outputs": [
      {
        "id": "sdi_out",
        "label": "SDI Out",
        "type": "sdi_3g"
      },
      {
        "id": "hdmi_out",
        "label": "HDMI Out",
        "type": "hdmi"
      },
      {
        "id": "ndi",
        "label": "NDI",
        "type": "ndi"
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "ATEM Television Studio Pro 4K",
    "outputs": [
      {
        "id": "program_sdi",
        "label": "Program SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "program_hdmi",
        "label": "Program HDMI",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "aux_sdi",
        "label": "AUX SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "multiview_sdi",
        "label": "Multiview SDI",
        "type": "sdi_3g",
        "count": 1
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "ATEM 1 M/E Production Studio 4K",
    "outputs": [
      {
        "id": "program_sdi",
        "label": "Program SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "program_hdmi",
        "label": "Program HDMI",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "aux_sdi",
        "label": "AUX 1 SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "multiview_sdi",
        "label": "Multiview SDI",
        "type": "sdi_3g",
        "count": 1
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "ATEM 2 M/E Production Studio 4K",
    "outputs": [
      {
        "id": "me1_program_sdi",
        "label": "ME1 Program SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "me2_program_sdi",
        "label": "ME2 Program SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "aux_sdi",
        "label": "AUX SDI 1-6",
        "type": "sdi_3g",
        "count": 6
      },
      {
        "id": "multiview_sdi",
        "label": "Multiview SDI 1-2",
        "type": "sdi_3g",
        "count": 2
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "ATEM Mini Pro",
    "outputs": [
      {
        "id": "program_hdmi",
        "label": "Program HDMI",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "stream_ethernet",
        "label": "Stream (Ethernet)",
        "type": "rtmp",
        "count": 1
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "ATEM Mini Extreme ISO",
    "outputs": [
      {
        "id": "program_hdmi",
        "label": "Program HDMI",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "multiview_hdmi",
        "label": "Multiview HDMI",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "stream_ethernet",
        "label": "Stream (Ethernet)",
        "type": "rtmp",
        "count": 1
      }
    ]
  },
  {
    "brand": "Roland",
    "model": "V-60HD",
    "outputs": [
      {
        "id": "program_hdmi",
        "label": "Program HDMI",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "program_sdi",
        "label": "Program SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "preview_hdmi",
        "label": "Preview HDMI",
        "type": "hdmi",
        "count": 1
      }
    ]
  },
  {
    "brand": "Roland",
    "model": "V-160HD",
    "outputs": [
      {
        "id": "program_hdmi",
        "label": "Program HDMI",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "program_sdi",
        "label": "Program SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "aux_sdi",
        "label": "AUX SDI 1-4",
        "type": "sdi_3g",
        "count": 4
      }
    ]
  },
  {
    "brand": "Ross Video",
    "model": "Carbonite Black",
    "outputs": [
      {
        "id": "me1_program",
        "label": "ME1 Program SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "me2_program",
        "label": "ME2 Program SDI",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "aux",
        "label": "AUX SDI 1-8",
        "type": "sdi_3g",
        "count": 8
      },
      {
        "id": "multiview",
        "label": "Multiview SDI 1-4",
        "type": "sdi_3g",
        "count": 4
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "ATEM Mini",
    "outputs": [
      {
        "id": "program_hdmi",
        "label": "Program HDMI",
        "type": "hdmi",
        "count": 1
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "ATEM Constellation 8K",
    "outputs": [
      {
        "id": "program_sdi",
        "label": "Program SDI",
        "type": "sdi_12g",
        "count": 1
      },
      {
        "id": "aux_sdi",
        "label": "AUX SDI",
        "type": "sdi_12g",
        "count": 12
      },
      {
        "id": "multiview_sdi",
        "label": "Multiview SDI",
        "type": "sdi_3g",
        "count": 4
      }
    ]
  },
  {
    "brand": "Grass Valley",
    "model": "Korona",
    "outputs": [
      {
        "id": "program",
        "label": "Program",
        "type": "sdi_3g",
        "count": 1
      },
      {
        "id": "aux",
        "label": "AUX",
        "type": "sdi_3g",
        "count": 8
      }
    ]
  },
  {
    "brand": "Yamaha",
    "model": "ProVisionaire",
    "outputs": [
      {
        "id": "program_hdmi",
        "label": "Program HDMI",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "program_sdi",
        "label": "Program SDI",
        "type": "sdi_3g",
        "count": 1
      }
    ]
  },
  {
    "brand": "OBS Project",
    "model": "OBS Studio",
    "outputs": [
      {
        "id": "program_ndi",
        "label": "Program (NDI / stream)",
        "type": "ndi",
        "count": 1
      }
    ]
  },
  {
    "brand": "StudioCoast",
    "model": "vMix",
    "outputs": [
      {
        "id": "program",
        "label": "Program output",
        "type": "hdmi",
        "count": 1
      },
      {
        "id": "ndi_out",
        "label": "NDI output",
        "type": "ndi",
        "count": 4
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "Mini Converter HDMI to SDI 6G",
    "outputs": [
      {
        "id": "sdi_out_1",
        "label": "SDI Out 1",
        "type": "sdi_3g"
      },
      {
        "id": "sdi_out_2",
        "label": "SDI Out 2 (loop)",
        "type": "sdi_3g"
      }
    ]
  },
  {
    "brand": "Blackmagic Design",
    "model": "Mini Converter SDI to HDMI 6G",
    "outputs": [
      {
        "id": "hdmi_out",
        "label": "HDMI Out",
        "type": "hdmi"
      },
      {
        "id": "sdi_loop",
        "label": "SDI Loop",
        "type": "sdi_3g"
      }
    ]
  },
  {
    "brand": "Generic",
    "model": "HDMI to SDI Scaler/Converter",
    "outputs": [
      {
        "id": "sdi_out",
        "label": "SDI Out",
        "type": "sdi_3g"
      }
    ]
  },
  {
    "brand": "AJA",
    "model": "Hi5 3G",
    "outputs": [
      {
        "id": "hdmi_out",
        "label": "HDMI Out",
        "type": "hdmi"
      }
    ]
  },
  {
    "brand": "AJA",
    "model": "HA5-4K",
    "outputs": [
      {
        "id": "sdi_out_1",
        "label": "SDI Out 1",
        "type": "sdi_3g"
      },
      {
        "id": "sdi_out_2",
        "label": "SDI Out 2",
        "type": "sdi_3g"
      }
    ]
  }
];
return {runFrom, getSignalFormat, devices};
})();