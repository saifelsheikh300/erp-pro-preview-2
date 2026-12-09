
const ICONS={"arrow-down-right": "<path d=\"m7 7 10 10\" /> <path d=\"M17 7v10H7\" />", "arrow-left": "<path d=\"m12 19-7-7 7-7\" /> <path d=\"M19 12H5\" />", "arrow-right": "<path d=\"M5 12h14\" /> <path d=\"m12 5 7 7-7 7\" />", "arrow-up-down": "<path d=\"m21 16-4 4-4-4\" /> <path d=\"M17 20V4\" /> <path d=\"m3 8 4-4 4 4\" /> <path d=\"M7 4v16\" />", "arrow-up-right": "<path d=\"M7 7h10v10\" /> <path d=\"M7 17 17 7\" />", "ban": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M4.929 4.929 19.07 19.071\" />", "banknote": "<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> <path d=\"M6 12h.01M18 12h.01\" />", "bell": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /> <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />", "bookmark": "<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />", "box": "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\" /> <path d=\"m3.3 7 8.7 5 8.7-5\" /> <path d=\"M12 22V12\" />", "boxes": "<path d=\"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z\" /> <path d=\"m7 16.5-4.74-2.85\" /> <path d=\"m7 16.5 5-3\" /> <path d=\"M7 16.5v5.17\" /> <path d=\"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z\" /> <path d=\"m17 16.5-5-3\" /> <path d=\"m17 16.5 4.74-2.85\" /> <path d=\"M17 16.5v5.17\" /> <path d=\"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z\" /> <path d=\"M12 8 7.26 5.15\" /> <path d=\"m12 8 4.74-2.85\" /> <path d=\"M12 13.5V8\" />", "briefcase": "<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />", "building-2": "<path d=\"M10 12h4\" /> <path d=\"M10 8h4\" /> <path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /> <path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /> <path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" />", "calculator": "<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" /> <line x1=\"8\" x2=\"16\" y1=\"6\" y2=\"6\" /> <line x1=\"16\" x2=\"16\" y1=\"14\" y2=\"18\" /> <path d=\"M16 10h.01\" /> <path d=\"M12 10h.01\" /> <path d=\"M8 10h.01\" /> <path d=\"M12 14h.01\" /> <path d=\"M8 14h.01\" /> <path d=\"M12 18h.01\" /> <path d=\"M8 18h.01\" />", "calendar": "<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" />", "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"M18 17V9\" /> <path d=\"M13 17V5\" /> <path d=\"M8 17v-3\" />", "chart-line": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /> <path d=\"m19 9-5 5-4-4-3 3\" />", "check": "<path d=\"M20 6 9 17l-5-5\" />", "chevron-down": "<path d=\"m6 9 6 6 6-6\" />", "chevron-left": "<path d=\"m15 18-6-6 6-6\" />", "chevron-right": "<path d=\"m9 18 6-6-6-6\" />", "circle-alert": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\" /> <line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\" />", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m16 9-5.5 5.5L8 12\" />", "circle-dollar-sign": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\" /> <path d=\"M12 18V6\" />", "circle-x": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m15 9-6 6\" /> <path d=\"m9 9 6 6\" />", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />", "database": "<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\" /> <path d=\"M3 5v14a9 3 0 0 0 18 0V5\" /> <path d=\"M3 12a9 3 0 0 0 18 0\" />", "download": "<path d=\"M12 15V3\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <path d=\"m7 10 5 5 5-5\" />", "ellipsis-vertical": "<circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"12\" cy=\"5\" r=\"1\" /> <circle cx=\"12\" cy=\"19\" r=\"1\" />", "eye": "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "factory": "<path d=\"M12 16h.01\" /> <path d=\"M16 16h.01\" /> <path d=\"M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z\" /> <path d=\"M8 16h.01\" />", "file-chart-column": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M8 18v-1\" /> <path d=\"M12 18v-6\" /> <path d=\"M16 18v-3\" />", "file-text": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /> <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /> <path d=\"M10 9H8\" /> <path d=\"M16 13H8\" /> <path d=\"M16 17H8\" />", "folder-kanban": "<path d=\"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2\" /> <path d=\"M8 10v4\" /> <path d=\"M12 10v2\" /> <path d=\"M16 10v6\" />", "import": "<path d=\"M12 3v12\" /> <path d=\"m8 11 4 4 4-4\" /> <path d=\"M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4\" />", "inbox": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\" /> <path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11\" />", "landmark": "<path d=\"M10 18v-7\" /> <path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /> <path d=\"M14 18v-7\" /> <path d=\"M18 18v-7\" /> <path d=\"M3 22h18\" /> <path d=\"M6 18v-7\" />", "languages": "<path d=\"m5 8 6 6\" /> <path d=\"m4 14 6-6 2-3\" /> <path d=\"M2 5h12\" /> <path d=\"M7 2h1\" /> <path d=\"m22 22-5-10-5 10\" /> <path d=\"M14 18h6\" />", "layout-dashboard": "<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\" /> <rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" />", "layout-list": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /> <rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" /> <path d=\"M14 4h7\" /> <path d=\"M14 9h7\" /> <path d=\"M14 15h7\" /> <path d=\"M14 20h7\" />", "life-buoy": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m4.93 4.93 4.24 4.24\" /> <path d=\"m14.83 9.17 4.24-4.24\" /> <path d=\"m14.83 14.83 4.24 4.24\" /> <path d=\"m9.17 14.83-4.24 4.24\" /> <circle cx=\"12\" cy=\"12\" r=\"4\" />", "map-pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /> <circle cx=\"12\" cy=\"10\" r=\"3\" />", "menu": "<path d=\"M4 5h16\" /> <path d=\"M4 12h16\" /> <path d=\"M4 19h16\" />", "moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />", "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /> <path d=\"M12 22V12\" /> <polyline points=\"3.29 7 12 12 20.71 7\" /> <path d=\"m7.5 4.27 9 5.15\" />", "panel-right-close": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M15 3v18\" /> <path d=\"m8 9 3 3-3 3\" />", "pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /> <path d=\"m15 5 4 4\" />", "percent": "<line x1=\"19\" x2=\"5\" y1=\"5\" y2=\"19\" /> <circle cx=\"6.5\" cy=\"6.5\" r=\"2.5\" /> <circle cx=\"17.5\" cy=\"17.5\" r=\"2.5\" />", "person": "<path d=\"M12 8v6\" /> <path d=\"m15 21-.578-1.734A26.6 26.6 0 0 0 12 14a26.6 26.6 0 0 0-2.422 5.266L9 21\" /> <path d=\"M7 13s2.415-5 5-5 5 5 5 5\" /> <circle cx=\"12\" cy=\"4\" r=\"1\" fill=\"currentColor\" />", "play": "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />", "plug": "<path d=\"M12 22v-5\" /> <path d=\"M15 8V2\" /> <path d=\"M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z\" /> <path d=\"M9 8V2\" />", "plus": "<path d=\"M5 12h14\" /> <path d=\"M12 5v14\" />", "radio": "<path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\" /> <path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\" /> <path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\" /> <path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" />", "receipt": "<path d=\"M12 17V7\" /> <path d=\"M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8\" /> <path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\" />", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /> <path d=\"M3 3v5h5\" />", "save": "<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /> <path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /> <path d=\"M7 3v4a1 1 0 0 0 1 1h7\" />", "scroll": "<path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /> <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />", "search": "<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />", "send": "<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /> <path d=\"M20.7 3.3 9.34 14.66\" />", "settings": "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />", "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />", "shield-check": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" />", "shopping-bag": "<path d=\"M16 10a4 4 0 0 1-8 0\" /> <path d=\"M3.103 6.034h17.794\" /> <path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\" />", "shopping-cart": "<path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\" /> <path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\" /> <circle cx=\"18\" cy=\"20\" r=\"2\" /> <circle cx=\"8\" cy=\"20\" r=\"2\" />", "sliders-horizontal": "<path d=\"M10 5H3\" /> <path d=\"M12 19H3\" /> <path d=\"M14 3v4\" /> <path d=\"M16 17v4\" /> <path d=\"M21 12h-9\" /> <path d=\"M21 19h-5\" /> <path d=\"M21 5h-7\" /> <path d=\"M8 10v4\" /> <path d=\"M8 12H3\" />", "sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /> <path d=\"M20 2v4\" /> <path d=\"M22 4h-4\" /> <circle cx=\"4\" cy=\"20\" r=\"2\" />", "store": "<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /> <path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /> <path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />", "table": "<path d=\"M12 3v18\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M3 15h18\" />", "target": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <circle cx=\"12\" cy=\"12\" r=\"6\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" />", "trash-2": "<path d=\"M10 11v6\" /> <path d=\"M14 11v6\" /> <path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /> <path d=\"M3 6h18\" /> <path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />", "trending-down": "<path d=\"M16 17h6v-6\" /> <path d=\"m22 17-8.5-8.5-5 5L2 7\" />", "truck": "<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\" /> <path d=\"M15 18H9\" /> <path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\" /> <circle cx=\"17\" cy=\"18\" r=\"2\" /> <circle cx=\"7\" cy=\"18\" r=\"2\" />", "upload": "<path d=\"M12 3v12\" /> <path d=\"m17 8-5-5-5 5\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />", "user": "<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /> <circle cx=\"12\" cy=\"7\" r=\"4\" />", "user-check": "<path d=\"m16 11 2 2 4-4\" /> <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />", "user-cog": "<path d=\"M10 15H6a4 4 0 0 0-4 4v2\" /> <path d=\"m14.305 16.53.923-.382\" /> <path d=\"m15.228 13.852-.923-.383\" /> <path d=\"m16.852 12.228-.383-.923\" /> <path d=\"m16.852 17.772-.383.924\" /> <path d=\"m19.148 12.228.383-.923\" /> <path d=\"m19.53 18.696-.382-.924\" /> <path d=\"m20.772 13.852.924-.383\" /> <path d=\"m20.772 16.148.924.383\" /> <circle cx=\"18\" cy=\"15\" r=\"3\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />", "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" />", "x": "<path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" />", "zap": "<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />"};
const MENU=[["briefcase", "المبيعات", "العملاء|عروض الأسعار|أوامر البيع|إذونات التسليم|فواتير المبيعات|إشعارات دائنة|فاتورة نقدية|مناديب المبيعات|فرق المبيعات|مصروفات المناديب|إعدادات المبيعات"], ["shopping-bag", "المشتريات", "الموردون|أوامر الشراء|إذونات الاستلام|فواتير المشتريات|إشعارات مدينة|مصروفات نقدية|إعدادات المشتريات"], ["boxes", "المخزون", "الأصناف|طلبات المواد|الأذون المخزنية|الجرد|تحميل المندوب|تسوية عهدة المندوبين|تسوية المخزون|المستودعات|السيريالات|التشغيلات|تنبيهات المخزون|إعدادات المخزون"], ["truck", "إدارة الأسطول", "السائقين|المركبات|رحلات التوصيل|تحميل مخزون المركبة|تسوية الرحلات|تسوية الناقل|إعدادات الأسطول"], ["store", "نقاط البيع", "شاشة البيع|فتح نقطة البيع|إقفال نقطة البيع|فواتير نقاط البيع|سجل دمج الفواتير|إعدادات نقاط البيع"], ["banknote", "المالية", "سندات القبض والصرف|الحسابات البنكية والخزائن|المستفيدون|أوامر الدفع|عهد الموظفين|تسليم نقدية المناديب|التسوية البنكية|تسوية المدفوعات|إلغاء التسوية|حقوق الملكية وتوزيع الأرباح*|إعدادات المالية"], ["calculator", "المحاسبة", "قيود اليومية|شجرة الحسابات|مراكز التكلفة|خطابات المطالبة|إعدادات المحاسبة"], ["target", "إدارة العملاء", "لوحة التحكم|العملاء المحتملين|الصفقات|المنتجات والخدمات|جهات الاتصال|أعضاء الفريق|الحسابات|المهام|الملاحظات|سجل المكالمات|التقويم|إعدادات إدارة العملاء"], ["user-cog", "الموارد البشرية", "الموظفون|الإجازات والحضور|مسيرات الرواتب|صرف الرواتب|الخصومات والجزاءات|طلبات الموظفين|المتقدمون|عروض العمل|التعيين|قوالب تهيئة الموظفين|التنقلات|الترقيات|إنهاء الخدمة|التقييمات|الدورات التدريبية|إعدادات الموارد البشرية"], ["factory", "التصنيع", "تكلفة الصنف|بدء التشغيل|أوامر التشغيل المرحلية|أوامر التشغيل|منصة ورشة العمل|قائمة المواد|خطط الإنتاج|بطاقات العمل|جداول الصيانة|سجلات الصيانة|أوامر إعادة التصنيع|سجلات التوقف|إعدادات التصنيع"], ["folder-kanban", "المشاريع", "المشاريع|المهام|سجلات الوقت|الميزانيات|إعدادات المشاريع"], ["landmark", "الأصول", "الأصول|حركة الأصول|إصلاحات الأصول|تعديل قيمة الأصول|رسملة الأصول|إعدادات الأصول"], ["shield", "الجودة*", ""], ["plug", "الربط مع المتاجر", ""], ["life-buoy", "الدعم*", ""], ["file-chart-column", "التقارير", "ميزان المراجعة|قائمة الدخل"], ["database", "بيانات رئيسية", "العناوين|الدول والمدن|المسميات الوظيفية"]];
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'].map(m=>m+' 26');

/* ===== بيانات وهمية: استبدلها بالـ API ===== */
const DATA={
 /* متغيرات وهمية: تأتي من حساب المستخدم المسجل دخوله */
 user:{name:'أحمد',company:'اسم الشركة'},
 sales:[18400,21200,19800,24600,26900,23500,28100,30400,27800,34200,38600,41500],
 purchases:[12100,14800,13200,15900,18300,16100,17600,21200,19400,22800,25100,24300],
 fin:{sales:315000,cogs:182000,opex:69950},
 counts:{customers:48,suppliers:17,items:126,draftSales:6,draftBuy:3,materials:4},
 receivables:47740,payables:31050,openOrders:12,
 aging:{labels:['غير متأخر','1–30 يوماً','31–60 يوماً','61–90 يوماً','أكثر من 90 يوماً'],ar:[21500,14200,6800,3400,1840],ap:[17900,8300,3200,1650,0]},
 customers:[['شركة العميل أ',54200],['مؤسسة العميل ب',43100],['شركة العميل ج',38800],['مصنع العميل د',24600],['متجر العميل هـ',19300]],
 suppliers:[['المورد الأول',47200],['المورد الثاني',29800],['المورد الثالث',18400],['المورد الرابع',12100],['المورد الخامس',8600]],
 salesGroups:[['أغذية',142000],['مشروبات',86000],['منظفات',51000],['أدوات مكتبية',24000],['أخرى',12000]],
 buyGroups:[['أغذية',96000],['مشروبات',55000],['منظفات',33000],['مستهلكات',21000],['أخرى',9000]],
 salesStatus:[['مكتمل',62],['قيد التسليم',25],['قيد الفوترة',13]],
 buyStatus:[['مكتمل',70],['قيد الاستلام',18],['قيد الفوترة',12]],
 overdueSales:[['شركة العميل أ',8850,49],['مؤسسة العميل ب',7400,37],['مصنع العميل د',5100,26],['شركة العميل ج',3600,14],['متجر العميل هـ',2250,6]],
 overdueBuy:[['المورد الأول',12700,34],['المورد الثاني',4800,18],['المورد الثالث',2900,9]],
 cash:[['الخزينة الرئيسية',18500],['البنك',42300],['صندوق المصروفات',-6200]],
 expenses:[['الرواتب',42000],['الإيجار',12000],['النقل',7400],['التسويق',5200],['مرافق',2350],['مكتبية',1000]],
 stock:{value:152050,items:126,low:7,out:2,
  inQty:[120,160,140,180,210,170,190,230,200,260,240,280],outQty:[90,130,125,150,185,160,170,200,195,220,230,250],
  warehouses:[['المخزن الرئيسي',98000],['مخزن الفرع',41000],['سيارات التوزيع',11050],['التالف',2000]],
  top:[['زيت 5 لتر',34000],['سكر 50 كجم',28500],['أرز 25 كجم',21000],['كرسي مكتب',14200],['ورق A4',9800]],
  groups:[['أغذية',83000],['مشروبات',34000],['منظفات',22000],['أخرى',13050]]}
};
const sum=a=>a.reduce((x,y)=>x+y,0);
const gross=DATA.fin.sales-DATA.fin.cogs, net=gross-DATA.fin.opex;

/* ===== أدوات ===== */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=(n,s=14,c='')=>`<svg class="i ${c}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
const num=v=>v.toLocaleString('en-US');
const money=v=>`<bdi dir="ltr">${v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</bdi> ج.م`;
const C=['var(--chart)','var(--chart2)','var(--teal)','var(--indigo)','var(--rose)'];

/* ===== الرسوم (SVG بمقاس الحاوية الفعلي) ===== */
function scale(vals,h){
  let max=Math.max(0,...vals),min=Math.min(0,...vals);
  const raw=(max-min||1)/4,p=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].find(m=>m*p>=raw)*p;
  max=Math.ceil(max/step)*step;min=Math.floor(min/step)*step;
  const ticks=[];for(let t=min;t<=max+step/2;t+=step)ticks.push(t);
  return {ticks,y:v=>10+(max-v)/(max-min||1)*(h-34)};
}
const gridSvg=(s,w,unit)=>s.ticks.map(t=>`<line x1="0" x2="${w-62}" y1="${s.y(t)}" y2="${s.y(t)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${w}" y="${s.y(t)+3}" text-anchor="end">${num(t)}${unit}</text>`).join('');
const short=(t,w)=>{const n=Math.max(4,Math.floor(w/5.5));return t.length>n?t.slice(0,n-1)+'…':t};

function lineChart(el,{series,unit=' ج.م'}){
  const w=el.clientWidth,h=el.clientHeight,s=scale(series.flatMap(x=>x.v),h),pw=w-72,n=MONTHS.length;
  const x=i=>pw-i*pw/(n-1)+4, every=Math.ceil(46/(pw/(n-1)));
  let out=gridSvg(s,w,unit);
  series.forEach((se,k)=>{
    const p=se.v.map((v,i)=>[x(i),s.y(v)]);
    const d=p.map((q,i)=>i?`C${(p[i-1][0]+q[0])/2},${p[i-1][1]} ${(p[i-1][0]+q[0])/2},${q[1]} ${q}`:`M${q}`).join('');
    out+=`<g class="series"><path class="area" d="${d}L${x(n-1)},${s.y(0)}L${x(0)},${s.y(0)}Z" fill="${C[k]}" opacity="${k?.035:.09}"/><path class="ln" pathLength="1" d="${d}" fill="none" stroke="${C[k]}" stroke-width="1.5"/>`;
    out+=p.map(q=>`<circle class="dot" cx="${q[0]}" cy="${q[1]}" r="2.5" fill="#fff" stroke="${C[k]}"/>`).join('')+'</g>';
  });
  MONTHS.forEach((m,i)=>{
    if(i%every===0)out+=`<text x="${x(i)}" y="${h-6}" text-anchor="middle" direction="rtl">${m}</text>`;
    const tip=`<b>${m}</b><br>`+series.map(se=>`${se.name}: ${num(se.v[i])}${unit}`).join('<br>');
    out+=`<rect x="${x(i)-pw/(n-1)/2}" y="0" width="${pw/(n-1)}" height="${h-20}" fill="transparent" data-tip="${tip.replace(/"/g,'&quot;')}"/>`;
  });
  el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${out}</svg>`;
}
function barChart(el,{items,unit=' ج.م'}){
  const w=el.clientWidth,h=el.clientHeight,s=scale(items.map(i=>i[1]),h),step=(w-66)/items.length,bw=Math.min(22,step*.55);
  let out=gridSvg(s,w,unit);
  items.forEach(([name,v],i)=>{
    const cx=w-66-step*(i+.5),y=Math.min(s.y(v),s.y(0)),bh=Math.abs(s.y(v)-s.y(0));
    out+=`<rect class="bar" style="transform-origin:0 ${s.y(0)}px;animation-delay:${(items.length-1-i)*60}ms" x="${cx-bw/2}" y="${y}" width="${bw}" height="${bh}" rx="2" fill="var(--chart)" data-tip="<b>${name}</b><br>${num(v)}${unit}"/>`;
    out+=`<text x="${cx}" y="${h-6}" text-anchor="middle" direction="rtl">${short(name,step)}</text>`;
  });
  el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${out}</svg>`;
}
function donut(el,{items}){
  const w=el.clientWidth,h=el.clientHeight,total=sum(items.map(i=>i[1])),r=68,len=2*Math.PI*r;
  let off=0,out='';
  items.forEach(([name,v],k)=>{
    const part=v/total*len;
    out+=`<circle class="arc" cx="${w/2}" cy="${h/2}" r="${r}" fill="none" stroke="${C[k]}" stroke-width="22" stroke-dasharray="${part-2} ${len-part+2}" stroke-dashoffset="${-off}" transform="rotate(-90 ${w/2} ${h/2})" data-tip="<b>${name}</b><br>${(v/total*100).toFixed(1)}%"/>`;
    off+=part;
  });
  el.innerHTML=`<svg viewBox="0 0 ${w} ${h}">${out}</svg>`;
}

/* ===== المكونات ===== */
let charts=[];
function chartCard(title,desc,kind,opts,names){
  const id=charts.push([kind,opts])-1;
  const tag=kind===lineChart?'الاتجاه':kind===donut?'التوزيع':'المقارنة';
  return `<div class="card chart"><span class="tag">${tag}</span><h4>${title}</h4><p class="desc">${desc}</p><div class="plot wait" data-chart="${id}"></div><div class="legend">${names.map((n,k)=>`<span><i style="background:${C[k]}"></i>${n}</span>`).join('')}</div></div>`;
}
const head=(k,t,d='')=>`<div class="head"><div><p class="kicker">${k}</p><h3>${t}</h3></div><p>${d}</p></div>`;
const reports=()=>head('ذكاء الأعمال','تقارير الأداء','اتجاهات ومقارنات مستمدة من التقارير للفترة المحددة.');
const kpis=a=>`<div class="grid g4">${a.map(([t,v,extra=''])=>`<div class="card kpi"><span>${t}</span><b>${v}</b>${extra}</div>`).join('')}</div>`;
const list=(t,rows)=>`<div class="card list"><header><b>${t}</b><button data-todo>عرض الكل ←</button></header>${rows.map(([n,v,d])=>`<div class="row"><div>${n}<small>متأخرة ${d} يوم</small></div><b>${money(v)}</b></div>`).join('')}</div>`;
const aging=(t,d,v)=>chartCard(t,d,barChart,{items:DATA.aging.labels.map((l,i)=>[l,v[i]])},['المستحق']);

function summary(){
  const card=(t,v,ic,extra='')=>`<div class="card fin"><div class="top"><span>${t}</span><span class="chip">${icon(ic,13)}</span></div><div class="val">${money(v)}</div>${extra}</div>`;
  return `<div class="card"><div class="cardhead">${icon('chart-line',16)}الملخص المالي لمالك الشركة<span class="pill">دورة الأرباح والخسائر الذكية</span></div>
  <div class="flow">${card('إجمالي المبيعات',DATA.fin.sales,'arrow-up-right')}${card('تكلفة البضاعة المباعة',DATA.fin.cogs,'arrow-down-right')}${card('مجمل الربح',gross,'percent',`<div class="under"><em>${(gross/DATA.fin.sales*100).toFixed(1)}% هامش مجمل الربح</em></div>`)}${card('المصروفات التشغيلية',DATA.fin.opex,'trending-down')}</div>
  <div class="card net"><span class="mut">صافي الربح</span><b style="color:${net<0?'var(--red)':'var(--green)'}">${money(net)}</b></div></div>`;
}
const profit=()=>chartCard('هيكل الربحية','المبيعات والتكاليف ومصروفات التشغيل وصافي الربح.',barChart,{items:[['المبيعات',DATA.fin.sales],['التكلفة',DATA.fin.cogs],['مصروفات التشغيل',DATA.fin.opex],['صافي الربح',net]]},['المبلغ']);
const capital=()=>chartCard('رأس المال العامل','مقارنة أرصدة المدينين الحالية بالدائنين.',donut,{items:[['المدينون',DATA.receivables],['الدائنون',DATA.payables]]},['المدينون','الدائنون']);

/* ===== التبويبات ===== */
const PANES={
 overview:['نظرة عامة','chart-column',()=>{
  const c=DATA.counts;
  const quick=[['file-text','فاتورة جديدة','إنشاء فاتورة مبيعات'],['chart-line','عرض سعر جديد','إنشاء عرض سعر'],['receipt','سند جديد','تسجيل سند'],['shopping-cart','أمر شراء جديد','أمر شراء'],['users','العملاء','عرض العملاء']];
  const ops=[['users','العملاء',c.customers,'سجلات أساسية'],['shopping-cart','الموردون',c.suppliers,'سجلات أساسية'],['box','الأصناف النشطة',c.items,'متاحة للمعاملات'],['file-text','مبيعات مسودة',c.draftSales,'تحتاج مراجعة أو اعتماد'],['shopping-cart','مشتريات مسودة',c.draftBuy,'تحتاج مراجعة أو اعتماد'],['box','طلبات المواد',c.materials,'طلب تشغيلي مفتوح']];
  return `<div class="card hero"><div><p class="kicker">ابدأ من هنا</p><h3>أنشئ أعمالك اليومية</h3><p class="mut">افتح أكثر السجلات استخداماً دون مغادرة ملخص الأعمال.</p></div>${quick.map(([i,a,b])=>`<button class="quick" data-todo><span class="chip">${icon(i,13)}</span><span><b>${a}</b><small>${b}</small></span></button>`).join('')}</div>
  ${head('العمليات اليومية','حركة الأعمال','السجلات الحالية والأعمال التي تنتظر فريقك.')}
  <div class="grid g6">${ops.map(([i,a,v,b])=>`<div class="card op"><div><span class="chip">${icon(i,12)}</span><span>${a}<b>${v}</b></span></div><p>${b}</p></div>`).join('')}</div>
  ${summary()}
  ${kpis([['الإيرادات',money(DATA.fin.sales)],['المصروفات',money(DATA.fin.cogs+DATA.fin.opex)],['صافي الدخل',money(net)],['طلبات مفتوحة',DATA.openOrders+' أمر بيع'],['المستحقات القائمة',money(DATA.receivables)],['الذمم الدائنة',money(DATA.payables)],['فواتير متأخرة',DATA.overdueSales.length+' فواتير'],['مشتريات متأخرة',DATA.overdueBuy.length+' فواتير']])}
  ${reports()}
  ${chartCard('اتجاه الأعمال','حركة المبيعات والمشتريات خلال الفترة المحددة.',lineChart,{series:[{name:'الإيرادات',v:DATA.sales},{name:'الإنفاق',v:DATA.purchases}]},['الإيرادات','الإنفاق'])}
  <div class="grid g2">${profit()}${capital()}</div>
  <div class="grid g2">${list('مبيعات متأخرة',DATA.overdueSales)}${list('مشتريات متأخرة',DATA.overdueBuy)}</div>`;
 }],
 sales:['المبيعات','chart-line',()=>`${head('ذكاء الأعمال','أداء المبيعات','تابع الإيرادات والمستحقات وفواتير المبيعات.')}
  ${kpis([['الإيرادات',money(DATA.fin.sales)],['المستحقات القائمة',money(DATA.receivables)],['فواتير متأخرة',DATA.overdueSales.length+' فواتير'],['طلبات مفتوحة',DATA.openOrders+' أمر بيع']])}
  ${reports()}
  ${chartCard('اتجاه المبيعات','إيرادات فواتير المبيعات المعتمدة حسب الفترة.',lineChart,{series:[{name:'الإيرادات',v:DATA.sales}]},['الإيرادات'])}
  <div class="grid g2">${chartCard('أفضل العملاء','العملاء الأعلى تحقيقاً لإيرادات الفواتير.',barChart,{items:DATA.customers},['الإيرادات'])}${chartCard('المبيعات حسب مجموعة الصنف','توزيع إيرادات الفواتير على مجموعات المنتجات.',barChart,{items:DATA.salesGroups},['الإيرادات'])}</div>
  <div class="grid g2">${aging('أعمار المدينين','أرصدة العملاء المستحقة حسب أيام التأخير.',DATA.aging.ar)}${chartCard('حالة أوامر البيع','الأوامر المعتمدة حسب حالة التنفيذ.',donut,{items:DATA.salesStatus},DATA.salesStatus.map(x=>x[0]))}</div>
  ${list('مبيعات متأخرة',DATA.overdueSales)}`],
 buy:['المشتريات','shopping-cart',()=>`${head('ذكاء الأعمال','أداء المشتريات','راقب الإنفاق والتزامات الموردين وفواتير المشتريات.')}
  ${kpis([['المشتريات',money(sum(DATA.purchases))],['الذمم الدائنة',money(DATA.payables)],['مشتريات متأخرة',DATA.overdueBuy.length+' فواتير'],['الموردون',DATA.counts.suppliers]])}
  ${reports()}
  ${chartCard('اتجاه المشتريات','إنفاق فواتير المشتريات المعتمدة حسب الفترة.',lineChart,{series:[{name:'الإنفاق',v:DATA.purchases}]},['الإنفاق'])}
  <div class="grid g2">${chartCard('أفضل الموردين','الموردون الأعلى من حيث إنفاق الفواتير.',barChart,{items:DATA.suppliers},['الإنفاق'])}${chartCard('الإنفاق حسب مجموعة الصنف','توزيع إنفاق المشتريات على مجموعات الأصناف.',barChart,{items:DATA.buyGroups},['الإنفاق'])}</div>
  <div class="grid g2">${aging('أعمار الدائنين','أرصدة الموردين المستحقة حسب أيام التأخير.',DATA.aging.ap)}${chartCard('حالة أوامر الشراء','الأوامر المعتمدة حسب حالة الاستلام والفوترة.',donut,{items:DATA.buyStatus},DATA.buyStatus.map(x=>x[0]))}</div>
  ${list('مشتريات متأخرة',DATA.overdueBuy)}`],
 fin:['المالية','landmark',()=>`${head('ذكاء الأعمال','الأداء المالي','افهم الربحية والإيرادات والمصروفات والتوازن بين المدينين والدائنين.')}
  ${summary()}${reports()}
  ${chartCard('حركة دفتر الأستاذ','حركة المدين والدائن خلال الفترة المحددة.',lineChart,{series:[{name:'مدين',v:DATA.sales},{name:'دائن',v:DATA.purchases}]},['مدين','دائن'])}
  <div class="grid g2">${profit()}${capital()}</div>
  <div class="grid g2">${chartCard('توزيع المصروفات','أكبر حسابات مصروفات التشغيل خلال الفترة.',barChart,{items:DATA.expenses},['المبلغ'])}${chartCard('أرصدة النقد والبنوك','أرصدة الحسابات النقدية والبنكية.',barChart,{items:DATA.cash},['الرصيد'])}</div>`],
 stock:['المخزون','box',()=>{const s=DATA.stock;return `${head('ذكاء الأعمال','الرقابة على المخزون','راقب قيمة المخزون والأصناف المتاحة ومخاطر الحدود.')}
  ${kpis([['إجمالي قيمة المخزون',money(s.value)],['إجمالي الأصناف',s.items],['أقل من حد الطلب',s.low],['أصناف بدون مخزون',s.out]])}
  <div class="card">${`<div class="cardhead">تنبيهات المخزون</div>`}<div class="alerts" style="padding-top:14px"><div><b style="color:var(--ink)">${s.low+s.out+3}</b>كل التنبيهات</div><div><b style="color:var(--red)">${s.out}</b>حرج</div><div><b style="color:var(--amber)">${s.low}</b>تحذير</div><div><b style="color:var(--blue)">3</b>معلومة</div></div></div>
  ${reports()}
  ${chartCard('حركة المخزون','الكميات الواردة والصادرة خلال الفترة المحددة.',lineChart,{series:[{name:'وارد',v:s.inQty},{name:'صادر',v:s.outQty}],unit:''},['وارد','صادر'])}
  <div class="grid g2">${chartCard('قيمة المخزون حسب المستودع','أعلى قيم المخزون عبر المستودعات.',barChart,{items:s.warehouses},['قيمة المخزون'])}${chartCard('أعلى أصناف المخزون','الأصناف ذات أعلى قيمة مخزون حالية.',barChart,{items:s.top},['قيمة المخزون'])}</div>
  ${chartCard('قيمة المخزون حسب مجموعة الصنف','توزيع قيمة المخزون على مجموعات الأصناف.',barChart,{items:s.groups},['قيمة المخزون'])}`}]
};

/* ===== التشغيل ===== */
$$('[data-var]').forEach(e=>e.textContent=e.dataset.var.split('.').reduce((o,k)=>o[k],DATA));
/* تعليم الصفحة الحالية في القائمة */
function select(b){
  $$('#nav .on,#nav .current,#nav .parent').forEach(x=>{x.classList.remove('on','current','parent');x.removeAttribute('aria-current')});
  const home=b.hasAttribute('data-home'), sub=b.closest('.sub');
  b.classList.add(home?'on':'current');b.setAttribute('aria-current','page');
  if(sub)sub.previousElementSibling.classList.add('parent');
  const name=(b.querySelector('span')||b).firstChild.textContent;
  const section=sub?sub.previousElementSibling.title:'';
  $('header h1').textContent=section?`${section} / ${name}`:name;
  $('#home').hidden=!home;$('#screen').hidden=home;
  if(!home)$('#screen').innerHTML=`<div class="card blank"><h3>${name}</h3><p>هذه الشاشة لم تُبنَ بعد</p></div>`;
  $('#scroll').scrollTop=0;app.classList.remove('drawer');
  closePop();closeModal();
  const route=(ROUTES2[section]||{})[name]||(section==='المبيعات'?MENU_ROUTES[name]:section==='المشتريات'?BUY_ROUTES[name]:null);
  if(route)openRoute(route);
}
const still=matchMedia('(prefers-reduced-motion:reduce)');
/* الرسم يتحرك عند ظهوره في الشاشة */
const seen=new IntersectionObserver(list=>list.forEach(e=>{
  if(!e.isIntersecting)return;
  const el=e.target;seen.unobserve(el);el.classList.replace('wait','play');
  setTimeout(()=>el.classList.remove('play'),1600);
}),{threshold:.35});
/* عدّاد الأرقام */
function countUp(root){
  if(still.matches)return;
  root.querySelectorAll('.val bdi,.kpi bdi,.net bdi,.op b').forEach(el=>{
    const text=el.textContent,end=parseFloat(text.replace(/,/g,'')),dec=text.includes('.')?2:0,t0=performance.now();
    const step=t=>{
      if(!el.isConnected)return;
      const k=Math.min(1,(t-t0)/800);
      el.textContent=k<1?(end*(1-(1-k)**3)).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec}):text;
      if(k<1)requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
let current='overview';
const draw=()=>$$('[data-chart]').forEach(el=>{const [fn,o]=charts[el.dataset.chart];if(el.clientWidth)fn(el,o)});
function show(key){
  current=key;charts=[];$('#tip').hidden=true;
  $('#pane').innerHTML=PANES[key][2]();
  $$('.tab').forEach(t=>{const on=t.dataset.tab===key;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)});
  draw();countUp($('#pane'));
  seen.disconnect();$$('.plot').forEach(el=>seen.observe(el));
}
const soon='<em>قريبًا</em>', label=s=>s.replace('*','')+(s.endsWith('*')?soon:'');
$('#nav').innerHTML=`<button class="item on" data-home>${icon('layout-dashboard')}<span>لوحة التحكم</span></button>`+MENU.map(([ic,name,sub])=>
  `<button class="item" ${sub?'aria-expanded="false"':'data-todo'} title="${name.replace('*','')}">${icon(ic)}<span>${label(name)}</span>${sub?icon('chevron-left',11,'chev'):''}</button>`+
  (sub?`<div class="sub"><div>${sub.split('|').map(s=>`<button data-todo>${label(s)}</button>`).join('')}</div></div>`:'')).join('');
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon,15));
$('#tabs').innerHTML=Object.entries(PANES).map(([k,[n,i]])=>`<button class="tab" role="tab" data-tab="${k}"><span class="chip" style="width:21px;height:21px">${icon(i,13)}</span>${n}</button>`).join('');

let toastTimer;
function toast(msg){const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2000)}
const app=$('#app'), narrow=matchMedia('(max-width:760px)');
document.addEventListener('click',e=>{
  const tip=e.target.closest('[data-tip]'); if(!tip)$('#tip').hidden=true;
  if(e.target.id==='shade')return app.classList.remove('drawer');
  const b=e.target.closest('button'); if(!b)return;
  if(b.id==='toggle')return app.classList.toggle('mini');
  if(b.id==='menuBtn')return app.classList.add('drawer');
  if(b.dataset.tab)return show(b.dataset.tab);
  if(b.hasAttribute('aria-expanded')){
    const open=app.classList.contains('mini')&&!narrow.matches ? true : b.getAttribute('aria-expanded')!=='true';
    app.classList.remove('mini');b.setAttribute('aria-expanded',open);return;
  }
  if(b.hasAttribute('data-home')){select(b);return show('overview')}
  if(b.closest('#nav'))return select(b);
  if(b.parentElement.id==='seg'){$$('#seg button').forEach(x=>x.classList.toggle('on',x===b));return toast('البيانات تجريبية: الفلتر لا يغيّر الأرقام')}
  toast('هذه الشاشة لم تُبنَ بعد');
});
function showTip(e){
  const t=e.target.closest?.('[data-tip]'),tip=$('#tip'); if(!t){tip.hidden=true;return}
  tip.innerHTML=t.dataset.tip;tip.hidden=false;
  tip.style.left=Math.max(6,Math.min(e.clientX+12,innerWidth-tip.offsetWidth-6))+'px';
  tip.style.top=Math.max(6,e.clientY-tip.offsetHeight-10)+'px';
}
document.addEventListener('pointermove',showTip);
document.addEventListener('pointerdown',showTip);
$('#scroll').addEventListener('scroll',()=>$('#tip').hidden=true,{passive:true});
/* إعادة رسم الرسوم فقط عند تغير العرض */
let lastW=0,timer;
new ResizeObserver(([r])=>{const w=Math.round(r.contentRect.width);if(w===lastW)return;lastW=w;clearTimeout(timer);timer=setTimeout(draw,120)}).observe($('#pane'));
show(current);
document.fonts.ready.then(draw);
