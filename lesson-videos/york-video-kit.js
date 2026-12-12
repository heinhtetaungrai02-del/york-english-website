/* =========================================================
   YORK ENGLISH — Video Kit
   Shared engine for lesson videos (lesson-videos/*.html):
   brand logo animation, scene timeline, brand transitions,
   synthesised music + sound effects (no audio files, no
   licences), player controls and MP4/WebM recording.

   A lesson page calls:
     YorkVideo.mount({ el, title, label, fileBase, scenes, cues })
   where each scene is { dur, draw(S, t, dur), chrome?, wipe? }.
   ========================================================= */
(function () {
  "use strict";

  const BRAND = {
    navy: "#071B3A", red: "#E50920", redDark: "#B80619", white: "#FFFFFF", grey: "#E9EEF4",
    ink: "#0B1730", muted: "#55637A", sky: "#3D8BFF", teal: "#0FA394", sun: "#FFC845", line: "#C9D3E0",
  };
  const FONT = {
    display: '"Bebas Neue", "Oswald", Impact, "Arial Narrow", sans-serif',
    sub: '"Montserrat", "Segoe UI", system-ui, -apple-system, sans-serif',
  };

  /* ---------- math ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeBack = t => { const c1 = 1.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const prog = (t, start, dur) => clamp((t - start) / dur);

  /* ---------- logo (vector paths from assets/img/logo.svg) ---------- */
  const NAVY = "M427.8 503.9C440.3 502.6 461.5 497.0 468.6 493.2C469.6 492.6 473.0 490.9 476.0 489.4C496.3 479.4 516.0 458.8 526.5 436.5C531.2 426.8 541.2 398.6 544.5 386.5C545.3 383.2 547.1 376.4 548.5 371.5C552.7 355.5 554.2 335.8 552.0 322.8C550.5 313.2 543.9 301.2 536.2 293.8C522.0 280.0 503.2 273.7 477.0 273.7C445.2 273.7 419.9 283.0 393.1 304.4C385.4 310.6 375.3 323.2 366.6 337.2C362.5 344.0 354.7 366.4 346.0 396.5C344.8 400.4 343.3 405.8 342.4 408.5C331.5 445.4 334.3 466.6 352.2 484.4C364.2 496.3 380.1 502.3 404.0 504.0C409.8 504.4 415.3 504.8 416.3 504.8C417.3 504.9 422.4 504.5 427.8 503.9ZM229.7 502.1C231.3 500.2 238.0 484.9 240.0 478.5C240.5 476.9 242.1 472.4 243.5 468.5C245.0 464.6 246.8 459.7 247.5 457.5C248.3 455.3 250.1 450.4 251.5 446.5C253.0 442.6 254.8 437.7 255.5 435.5C256.3 433.3 257.6 429.6 258.5 427.2C260.0 423.1 271.5 409.3 298.0 380.0C303.8 373.7 312.8 363.5 318.0 357.6C335.1 338.0 345.0 326.8 359.9 310.2C374.1 294.3 376.9 290.6 375.7 289.4C375.4 289.1 361.1 288.9 343.8 288.9L312.5 289.0L307.9 293.8C305.4 296.5 300.8 302.0 297.7 306.1C291.0 314.9 277.0 332.0 270.1 339.9C267.4 343.0 261.2 350.4 256.3 356.4C251.5 362.4 246.9 367.5 246.2 367.8C244.5 368.3 242.3 361.7 239.9 349.0C239.4 346.5 238.4 342.0 237.6 339.0C236.7 336.0 234.9 328.3 233.4 322.0C231.9 315.7 230.2 309.6 229.7 308.5C229.1 307.4 227.9 303.5 226.9 299.7C224.0 288.3 226.4 289.0 191.9 289.0C174.0 289.0 161.9 289.4 161.5 290.0C161.2 290.5 162.5 295.5 164.4 301.2C166.2 306.9 168.1 313.1 168.5 315.0C168.9 316.9 169.8 319.8 170.5 321.5C171.2 323.1 173.0 328.6 174.5 333.5C180.5 353.3 181.2 355.6 182.5 359.0C184.6 364.7 188.7 377.9 194.6 398.5C196.0 403.4 197.8 409.2 198.6 411.3C200.9 417.4 200.3 421.6 195.4 433.9C192.8 440.2 190.4 446.1 189.9 447.0C188.9 448.7 183.3 462.3 175.9 481.0C173.2 487.9 170.3 495.0 169.5 496.8C167.7 500.8 167.6 502.7 169.2 503.3C169.9 503.5 183.4 503.8 199.2 503.9C226.9 504.1 228.0 504.0 229.7 502.1ZM594.7 494.8C595.4 494.2 596.4 492.4 596.9 490.6C597.4 488.9 600.7 477.4 604.3 465.0C614.5 429.9 616.9 422.6 618.7 421.2C619.7 420.5 623.6 420.0 628.5 420.0C633.5 420.0 637.2 420.5 638.2 421.2C639.0 421.9 641.0 426.6 642.5 431.5C644.0 436.4 645.8 442.3 646.5 444.5C647.3 446.7 650.0 455.2 652.6 463.5C660.1 487.5 662.1 493.4 663.2 494.8C664.6 496.4 727.5 496.6 728.6 494.9C728.9 494.3 728.3 491.7 727.2 489.1C723.8 481.7 706.0 436.3 702.3 426.1C697.5 412.4 697.4 412.7 707.8 407.7C730.6 396.7 745.5 382.5 754.8 363.0C762.5 346.8 765.4 323.5 761.4 309.9C755.7 290.5 740.0 279.1 714.5 276.0C706.0 274.9 608.9 275.4 603.3 276.5C601.7 276.9 600.7 278.5 599.1 284.2C594.0 301.3 591.8 308.7 590.5 312.5C589.8 314.7 588.0 320.6 586.5 325.5C581.8 341.2 575.9 360.4 574.5 364.5C572.8 369.4 560.5 409.5 558.5 416.5C550.1 446.2 545.4 462.6 543.8 468.0C537.4 490.0 536.4 495.0 537.9 496.0C539.8 497.1 593.3 496.0 594.7 494.8ZM802.4 495.4C804.1 494.7 806.0 489.1 812.0 467.0C814.3 458.5 817.1 448.7 818.1 445.2C819.1 441.8 820.0 438.2 820.0 437.2C820.1 432.5 824.0 427.1 832.0 420.6C840.8 413.6 843.4 412.7 844.6 416.2C844.9 417.4 847.4 422.9 850.0 428.4C852.6 434.0 856.2 441.9 857.9 446.0C859.7 450.1 861.5 454.2 861.9 455.1C862.4 455.9 864.0 459.8 865.5 463.6C869.9 474.5 878.6 492.5 880.5 494.3C882.0 495.8 885.6 496.0 916.6 496.0L951.0 496.0L951.0 493.7C951.0 492.4 950.6 491.0 950.1 490.5C949.5 489.9 943.8 478.9 937.2 466.0C930.7 453.1 921.0 434.2 915.8 424.0C894.9 383.5 893.3 379.9 894.5 376.0C895.2 373.9 906.5 363.2 937.0 336.0C947.2 326.9 959.1 316.1 963.5 312.0C968.0 307.9 977.4 299.3 984.5 293.0C1002.9 276.6 1004.3 275.2 1003.5 274.0C1003.1 273.4 991.4 273.0 968.4 273.0L933.9 273.0L918.7 287.3C910.3 295.1 896.8 307.8 888.5 315.4C880.2 323.1 867.3 335.4 859.7 342.8C847.5 354.7 845.7 356.1 844.4 354.8C843.1 353.5 843.1 352.6 844.9 347.4C845.9 344.2 848.0 337.2 849.5 332.0C851.0 326.8 853.1 319.8 854.0 316.5C858.4 302.0 865.3 277.4 865.4 276.0C865.5 274.7 861.7 274.5 837.4 274.2C805.5 273.9 807.1 273.5 804.5 282.6C803.7 285.3 802.0 291.1 800.7 295.5C799.3 299.9 796.6 309.1 794.6 316.0C792.6 322.8 789.7 332.3 788.1 337.0C784.7 347.0 781.0 359.6 774.5 384.0C773.6 387.6 772.0 393.4 771.0 397.0C769.9 400.6 767.9 407.8 766.5 413.0C765.0 418.2 762.3 427.4 760.4 433.5C758.6 439.6 755.0 452.6 752.5 462.5C750.0 472.4 747.0 483.3 745.9 486.8C744.7 490.2 744.1 493.7 744.4 494.5C744.9 495.8 749.3 496.0 772.9 496.0C788.3 496.0 801.5 495.7 802.4 495.4ZM414.1 454.0C399.7 448.8 396.6 437.1 403.1 412.3C404.8 405.8 406.7 398.2 407.5 395.4C408.2 392.6 409.2 388.7 409.8 386.9C410.4 385.0 412.0 379.4 413.5 374.5C416.6 364.4 420.0 355.3 422.7 350.0C432.0 332.2 448.3 321.0 465.1 321.0C476.8 321.0 484.4 324.9 488.6 333.3C493.2 342.3 492.8 350.7 486.5 372.0C485.8 374.5 483.9 381.0 482.5 386.5C473.0 421.2 469.9 428.7 460.4 439.0C446.6 453.8 429.3 459.4 414.1 454.0ZM632.4 374.5C631.7 372.7 632.0 371.4 635.3 360.5C641.2 341.4 643.3 334.3 644.1 331.0C644.5 329.1 645.6 325.8 646.5 323.7L648.1 319.9L668.9 320.2L689.8 320.5L693.7 323.6C699.6 328.3 701.2 332.3 700.5 339.9C698.9 357.5 688.9 369.2 671.1 374.4C663.4 376.7 633.2 376.7 632.4 374.5ZM1090.0 733.9C1093.0 731.9 1099.8 727.4 1105.0 724.0C1129.4 707.9 1159.9 681.2 1183.8 655.0C1233.8 600.1 1247.8 545.8 1224.5 497.2C1214.4 476.2 1202.8 460.5 1178.7 435.3C1146.7 401.8 1135.1 383.1 1131.1 358.9C1128.3 342.3 1132.2 318.0 1137.6 318.0C1139.2 318.0 1139.7 320.0 1140.4 329.4C1141.3 340.4 1152.5 358.6 1164.3 368.3C1173.1 375.5 1191.4 387.0 1194.0 387.0C1195.8 387.0 1195.1 385.6 1189.1 378.2C1177.7 364.0 1169.0 340.5 1169.0 324.2C1169.0 319.4 1171.6 304.2 1173.1 300.3C1174.5 296.6 1178.1 297.4 1181.0 302.1C1189.7 316.1 1210.4 330.5 1232.1 337.4C1236.7 338.9 1242.5 340.8 1245.0 341.6C1247.5 342.4 1252.0 343.3 1255.0 343.6C1266.8 344.8 1267.5 345.8 1260.6 352.1C1258.2 354.3 1254.5 359.4 1252.4 363.3C1249.0 369.8 1248.6 371.3 1248.2 380.1C1247.6 392.2 1250.0 398.3 1258.4 406.3C1272.0 419.3 1291.4 420.4 1323.5 410.0C1355.4 399.6 1359.9 399.0 1365.6 404.0C1367.5 405.6 1369.6 406.7 1370.3 406.4C1372.4 405.6 1378.9 394.0 1379.6 390.0C1379.9 388.1 1380.6 385.1 1381.2 383.5C1381.7 381.9 1382.4 375.1 1382.7 368.5C1383.2 358.2 1383.0 355.9 1381.5 353.0C1379.5 349.2 1362.4 331.9 1357.9 329.3C1355.9 328.1 1355.0 326.9 1355.2 325.5C1355.5 323.6 1356.3 323.5 1375.0 323.2L1394.4 323.0L1397.2 320.3C1403.6 314.1 1399.5 310.0 1368.3 291.2C1355.8 283.6 1347.3 279.1 1321.7 266.2C1305.9 258.2 1300.9 255.2 1300.6 253.6C1300.3 252.5 1299.9 249.2 1299.6 246.5C1297.7 227.2 1278.3 214.3 1226.0 197.6C1204.6 190.7 1198.4 189.2 1183.9 187.5C1171.5 186.0 1169.6 186.0 1161.1 187.4C1139.8 191.1 1126.3 202.4 1113.9 227.0C1110.2 234.5 1109.4 235.2 1106.0 234.5C1104.6 234.3 1100.1 233.6 1096.0 233.0C1081.7 231.0 1065.6 225.2 1057.7 219.2C1039.4 205.2 1044.8 187.0 1067.4 187.0C1077.6 187.0 1098.1 192.4 1107.3 197.6C1110.1 199.2 1112.0 198.8 1112.0 196.6C1112.0 194.4 1103.4 183.5 1097.6 178.3C1090.8 172.3 1077.3 165.4 1069.3 163.9C1061.6 162.4 1043.8 163.3 1037.5 165.5C1023.1 170.4 1012.2 179.2 1007.3 189.8C1004.8 195.0 1004.6 196.6 1004.6 207.5C1004.5 219.1 1004.6 219.7 1007.9 226.4C1016.8 244.5 1034.8 256.8 1063.9 264.6C1069.1 265.9 1073.7 267.3 1074.2 267.6C1075.9 268.7 1074.9 270.8 1071.0 273.8C1063.2 280.2 1051.2 300.1 1046.9 314.0C1043.9 323.9 1043.7 345.9 1046.5 356.0C1050.1 369.3 1059.7 388.6 1061.7 386.7C1061.9 386.5 1062.2 382.1 1062.5 376.9C1063.5 357.0 1070.8 340.9 1087.0 322.5C1093.9 314.6 1097.7 312.0 1098.6 314.4C1098.9 315.2 1098.7 316.7 1098.1 317.9C1092.8 327.8 1091.2 357.9 1095.1 375.7C1098.2 389.8 1108.0 411.8 1117.8 427.0C1119.8 430.0 1126.8 439.7 1133.5 448.5C1171.1 498.4 1179.0 515.1 1179.0 545.1C1179.0 553.2 1176.1 569.5 1173.6 575.5C1171.3 580.9 1168.9 579.9 1167.4 573.0C1161.2 543.2 1127.5 502.5 1087.8 476.5C1071.2 465.7 1069.5 464.7 1053.5 456.7C1032.6 446.2 1016.0 439.4 1016.0 441.4C1016.0 441.6 1025.1 451.0 1036.3 462.2C1073.0 498.9 1092.5 526.3 1105.3 559.0C1114.0 581.1 1116.4 593.1 1116.4 613.5C1116.3 643.0 1112.2 660.5 1095.0 703.5C1089.4 717.8 1088.7 719.4 1084.8 727.9C1081.1 736.0 1080.5 740.0 1083.2 738.4C1083.9 738.0 1087.0 736.0 1090.0 733.9ZM1354.7 524.8C1372.3 508.5 1381.7 477.0 1376.4 451.5C1372.9 434.5 1366.6 426.1 1360.4 430.4C1358.3 431.9 1354.6 432.9 1324.0 440.5C1294.4 447.9 1281.8 453.5 1268.1 465.7C1262.2 470.9 1262.9 472.1 1273.1 474.4C1314.7 483.6 1339.2 499.5 1345.5 521.5C1347.0 526.5 1348.3 528.9 1349.8 529.0C1349.9 529.0 1352.1 527.1 1354.7 524.8ZM1216.5 276.4C1213.4 275.6 1200.0 271.0 1195.7 269.3C1193.3 268.3 1192.0 267.2 1192.2 266.2C1192.5 264.6 1199.8 261.7 1208.4 259.7C1216.2 257.8 1215.2 256.8 1198.5 249.6C1179.1 241.3 1173.0 238.1 1173.0 236.1C1173.0 235.0 1173.4 233.9 1173.9 233.6C1175.2 232.8 1216.3 236.8 1228.0 238.9C1240.9 241.2 1257.7 246.5 1260.7 249.3C1262.0 250.4 1263.2 252.3 1263.6 253.4C1263.9 254.6 1265.6 258.5 1267.2 262.2C1271.1 270.8 1270.7 271.6 1262.8 272.5C1259.3 272.9 1254.0 273.8 1251.0 274.6C1245.5 276.1 1220.3 277.4 1216.5 276.4ZM776.7 204.2C797.9 190.2 825.3 175.4 844.5 167.4C866.4 158.4 889.5 150.5 905.0 146.7C974.2 129.8 1068.2 128.9 1135.0 144.6C1142.7 146.4 1143.4 145.0 1137.4 139.5C1113.5 117.4 1070.6 100.3 1028.1 95.9C1003.6 93.3 964.8 96.5 938.5 103.1C904.4 111.7 885.0 119.4 858.0 134.8C834.6 148.2 822.7 156.9 793.0 182.6C783.7 190.6 768.0 206.2 768.0 207.4C768.0 208.9 771.3 207.7 776.7 204.2ZM1251.3 173.5C1250.1 88.7 1151.7 20.9 1047.0 32.5C1028.7 34.6 1006.9 38.4 993.2 42.1C967.6 48.8 926.2 64.0 925.2 66.8C924.7 68.5 927.6 68.3 936.6 65.9C960.2 59.7 993.2 57.0 1022.3 58.9C1032.3 59.5 1042.3 60.5 1044.5 61.0C1046.7 61.5 1052.8 62.6 1058.0 63.4C1110.0 71.8 1162.9 101.7 1190.6 138.5C1198.2 148.5 1202.6 155.6 1206.9 164.3C1210.5 171.9 1212.1 173.2 1220.0 175.3C1227.6 177.4 1243.6 183.6 1246.3 185.5C1251.0 188.8 1251.5 187.5 1251.3 173.5Z";
  const RED = "M976.7 665.7C977.8 664.8 979.2 662.5 979.8 660.7C980.3 659.0 981.9 654.6 983.3 651.0C984.6 647.4 988.2 637.8 991.3 629.5C994.3 621.2 997.5 613.1 998.4 611.5C999.3 609.9 1000.0 608.1 1000.0 607.6C1000.0 606.4 1004.4 595.3 1006.4 591.5C1007.3 589.8 1008.0 588.0 1008.0 587.5C1008.0 586.4 1014.5 569.6 1019.2 558.5C1022.1 551.9 1025.4 543.0 1026.7 538.5C1027.2 536.9 1027.0 536.7 1026.0 537.7C1025.0 538.6 1024.3 538.7 1023.3 537.9C1021.7 536.5 1021.6 534.3 1023.2 533.7C1023.9 533.4 1021.6 533.1 1018.0 533.1C995.4 532.7 804.9 533.0 753.5 533.5C719.4 533.7 567.3 534.4 415.5 535.0L139.5 536.0L136.8 539.2C133.9 542.5 121.6 560.4 114.6 571.3C112.4 574.7 101.9 590.7 91.3 606.8C80.7 622.9 72.0 636.2 72.0 636.5C72.0 636.7 70.3 639.5 68.2 642.7C58.3 657.5 54.0 664.5 54.0 665.7C54.0 666.5 56.0 667.0 59.8 667.3C62.9 667.5 270.1 667.6 520.1 667.6C952.1 667.5 974.9 667.4 976.7 665.7ZM454.7 638.1C439.8 633.2 433.0 623.9 433.0 608.5C433.0 585.9 451.5 563.7 473.8 559.4C491.6 556.0 502.9 558.6 514.0 568.7C519.2 573.3 519.0 574.9 513.1 579.9C505.4 586.4 499.7 587.7 496.1 583.8C488.8 576.1 479.4 576.0 469.4 583.6C462.2 589.2 456.9 605.5 460.0 613.0C463.6 621.7 478.2 622.5 484.3 614.4C487.0 610.8 485.8 609.0 481.1 609.0C476.1 609.0 474.9 607.1 476.0 601.0C477.3 594.1 478.8 593.4 494.3 592.6C514.1 591.6 515.7 592.8 512.0 605.5C510.8 609.4 509.3 614.8 508.5 617.6C507.7 620.4 506.3 624.4 505.5 626.3C504.7 628.3 504.0 631.0 504.0 632.4C504.0 638.4 492.3 641.5 487.3 636.8L485.0 634.6L480.5 636.8C473.9 640.0 462.2 640.6 454.7 638.1ZM197.0 638.2C194.8 637.7 193.4 636.9 193.2 635.7C192.8 634.0 198.2 615.9 202.0 606.0C202.9 603.5 204.7 598.1 206.0 594.0C207.3 589.9 209.7 582.7 211.3 578.0C212.8 573.3 214.6 567.9 215.1 566.0C216.9 560.0 216.7 560.0 247.5 560.0C281.0 560.0 279.8 559.6 276.5 570.8C274.2 578.5 272.5 579.1 253.9 578.8C238.7 578.5 238.7 578.5 236.9 581.0C236.0 582.4 234.9 584.4 234.6 585.5C233.4 589.7 235.0 590.2 249.1 590.4L262.5 590.5L262.8 593.0C263.3 596.1 261.3 603.0 259.2 605.2C257.9 606.7 255.8 607.0 244.9 607.0C237.9 607.0 231.4 607.3 230.5 607.6C228.7 608.3 224.7 616.6 225.5 617.9C225.7 618.4 233.4 618.9 242.6 619.2C260.1 619.8 261.6 620.2 260.4 624.5C259.8 626.5 255.1 637.2 254.5 637.8C253.9 638.4 200.3 638.8 197.0 638.2ZM751.5 637.3C743.5 635.9 739.7 634.1 732.8 628.6C727.4 624.4 727.8 622.4 735.6 616.2C743.1 610.3 745.7 609.8 750.7 613.6C757.7 618.9 765.4 620.4 770.9 617.6C779.4 613.1 776.4 608.6 762.2 604.5C756.8 602.9 749.2 598.8 746.5 596.0C740.9 590.2 742.0 576.4 748.6 569.6C762.5 555.3 788.9 552.1 804.2 562.9C812.0 568.4 811.7 571.1 802.9 577.2C796.5 581.7 794.0 581.9 789.4 578.3C783.0 573.4 770.0 574.6 770.0 580.0C770.0 582.2 777.0 586.2 782.9 587.5C795.0 590.1 803.0 598.0 803.0 607.4C803.0 628.2 779.0 642.1 751.5 637.3ZM305.1 636.3C304.5 635.2 304.6 633.7 305.2 632.1C306.5 629.0 309.6 618.6 311.4 611.4C312.2 608.6 314.1 601.8 315.8 596.4C317.5 590.9 320.3 581.8 322.1 576.0C323.9 570.2 325.9 564.3 326.7 562.8L328.1 560.0L339.6 560.0L351.0 560.0L352.0 562.8C352.6 564.3 353.4 566.3 354.0 567.2C355.4 569.7 364.0 591.9 364.1 593.3C364.1 594.0 364.6 593.4 365.2 592.0C366.2 589.7 366.3 589.7 366.8 591.4C367.1 593.0 367.5 592.7 368.5 589.9C373.6 575.8 374.9 572.1 375.4 569.5C377.4 560.4 380.7 558.4 392.6 559.4C400.0 560.0 401.0 560.4 401.0 562.9C401.0 564.5 392.6 593.2 390.1 600.0C389.6 601.4 387.9 606.5 386.4 611.5C380.9 629.9 378.8 635.5 377.2 636.8C376.2 637.5 372.2 638.0 366.4 638.0C357.3 638.0 357.1 637.9 354.6 634.9C353.2 633.2 352.0 630.9 352.0 629.7C352.0 628.5 350.9 625.5 349.6 623.0C348.3 620.5 346.0 614.9 344.5 610.5C343.0 606.1 341.6 602.1 341.3 601.7C340.5 600.3 338.2 603.0 337.4 606.3C335.9 613.4 327.6 634.6 325.8 636.2C322.9 638.8 306.6 638.8 305.1 636.3ZM551.2 637.3C549.8 636.7 549.6 633.8 551.0 629.6C551.5 627.9 553.3 622.2 555.0 617.0C556.7 611.8 558.6 605.7 559.1 603.5C559.6 601.3 560.9 597.0 561.9 594.0C562.9 591.0 565.7 582.3 568.1 574.6C573.2 558.4 573.1 558.5 585.9 559.4C596.7 560.1 597.4 560.8 595.4 568.0C594.5 571.0 593.3 575.8 592.5 578.5C591.8 581.2 589.9 587.8 588.2 593.0C586.5 598.2 584.6 604.5 584.0 607.0C583.4 609.5 582.6 612.5 582.3 613.7C581.9 615.5 582.1 615.8 583.9 615.3C586.2 614.7 586.7 615.9 584.8 617.8C583.9 618.7 587.0 619.0 598.8 619.0C616.5 619.0 616.3 618.9 613.4 627.8C609.9 638.6 611.8 638.0 580.1 637.9C564.9 637.9 551.9 637.6 551.2 637.3ZM656.0 636.5C654.7 634.9 655.2 630.2 657.5 623.5C658.2 621.3 660.1 615.2 661.6 610.0C665.0 597.8 674.8 566.2 676.0 563.2C677.3 560.1 680.9 559.0 689.9 559.0C701.7 559.0 702.1 559.5 698.6 571.1C697.1 576.3 694.9 583.6 693.8 587.5C692.8 591.4 691.2 596.0 690.4 597.8C689.6 599.6 689.0 601.8 689.0 602.6C689.0 603.4 687.2 609.4 685.1 615.8C683.0 622.2 680.7 629.3 680.1 631.6C678.7 636.9 676.2 638.0 665.6 638.0C659.4 638.0 656.9 637.6 656.0 636.5ZM841.2 635.8C839.6 634.2 839.7 632.8 841.4 628.8C842.2 627.0 844.0 621.7 845.4 617.0C846.8 612.3 849.8 602.7 852.0 595.6C854.2 588.5 856.0 582.1 856.0 581.4C856.0 580.6 856.7 578.6 857.5 576.8C858.3 575.0 859.6 570.9 860.5 567.8C862.8 559.2 863.6 558.8 875.1 559.2C880.4 559.3 885.2 559.8 885.6 560.2C886.0 560.7 885.1 566.2 883.6 572.5C882.0 578.8 881.1 584.7 881.4 585.5C881.8 586.7 884.0 587.0 891.4 587.0C902.6 587.0 902.4 587.2 906.4 574.9C907.7 570.7 909.8 565.4 910.9 563.1L913.0 559.0L922.9 559.0C935.7 559.0 936.7 559.8 934.0 567.3C932.2 572.5 930.0 579.8 926.0 594.0C924.9 598.1 923.3 603.5 922.6 606.0C921.8 608.5 920.9 611.9 920.5 613.5C919.9 616.4 917.5 623.1 914.2 631.3C913.3 633.4 911.9 635.5 911.1 635.9C909.1 636.9 892.8 636.6 891.1 635.6C889.5 634.6 890.3 628.5 893.1 619.9C894.2 616.5 895.0 612.2 894.8 610.2L894.5 606.5L885.1 606.2C879.1 606.0 875.3 606.3 874.4 607.1C873.6 607.7 871.7 612.4 870.1 617.4C866.2 629.6 863.5 635.6 861.5 636.4C858.5 637.5 842.5 637.1 841.2 635.8ZM386.3 264.1C387.1 263.5 390.3 257.7 393.5 251.2C410.0 217.4 409.1 219.6 406.4 218.6C405.5 218.3 355.2 218.0 294.6 218.0C169.2 218.0 182.0 216.9 176.6 227.8C174.8 231.5 170.3 240.3 166.6 247.3C157.6 264.4 157.6 264.4 171.0 265.0C194.6 266.1 384.8 265.4 386.3 264.1Z";
  const WHITE = "M479.5 634.1C485.5 631.5 487.2 631.5 489.6 634.1C491.1 635.8 492.3 636.1 495.3 635.7C500.5 635.0 501.7 633.7 502.5 628.2C502.8 625.6 504.5 619.7 506.1 615.0C513.4 594.4 513.5 594.5 496.0 595.4C480.2 596.3 480.3 596.3 478.9 601.2C477.8 605.6 478.9 607.5 482.1 606.5C483.0 606.2 484.9 606.4 486.4 606.9C490.5 608.5 489.9 612.4 484.7 617.5C477.4 624.8 466.5 624.8 460.0 617.4C455.0 611.7 454.7 609.8 457.0 600.9C460.0 589.0 465.0 582.5 474.4 577.7C482.8 573.4 488.3 574.1 495.7 580.3C500.8 584.5 503.6 584.3 509.8 579.3C514.9 575.2 515.0 573.4 510.8 569.3C504.0 562.8 498.9 561.0 487.0 561.0C474.3 561.0 469.3 562.3 459.0 568.4C452.3 572.3 442.0 582.7 442.0 585.6C442.0 586.0 441.1 588.1 440.1 590.4C435.1 601.2 434.8 616.5 439.4 624.5C445.8 635.3 465.9 640.1 479.5 634.1ZM254.1 633.8C254.6 633.1 255.0 631.5 255.0 630.3C255.0 629.1 255.4 627.8 256.0 627.5C256.6 627.2 257.0 626.1 257.0 625.1C257.0 622.8 251.9 622.0 236.6 622.0C222.1 622.0 220.3 620.2 225.1 610.2C227.9 604.5 229.6 604.0 244.6 604.0L257.1 604.0L258.6 600.4C261.4 593.7 261.1 593.6 246.0 593.0L232.5 592.5L231.6 589.8C230.3 586.1 234.3 577.2 237.9 575.9C239.2 575.3 246.5 575.2 254.6 575.6C271.8 576.4 273.5 575.8 274.6 568.4C275.0 565.6 274.9 563.5 274.2 563.1C273.7 562.8 260.9 562.7 245.8 563.0L218.5 563.5L217.3 568.0C216.7 570.5 215.6 574.1 214.9 576.0C210.4 589.3 209.0 593.3 207.0 599.5C205.8 603.4 204.0 608.8 203.0 611.5C202.0 614.2 200.3 619.6 199.2 623.5C198.1 627.4 196.9 631.3 196.5 632.2C195.2 635.4 199.7 635.8 226.9 635.5C247.4 635.2 253.5 634.8 254.1 633.8ZM324.8 633.8C325.3 633.1 327.5 627.8 329.5 622.0C333.2 611.6 333.8 609.7 336.0 601.2C337.0 597.1 337.3 596.9 340.3 597.2C343.3 597.5 343.6 597.9 345.0 603.0C346.8 609.3 350.0 618.0 351.2 619.6C351.6 620.2 352.6 622.8 353.4 625.4C356.1 634.4 356.9 635.0 366.4 635.0C376.4 635.0 376.5 634.9 380.2 623.0C381.6 618.3 384.7 608.6 386.9 601.5C389.1 594.4 391.9 585.1 393.1 581.0C394.3 576.9 395.9 571.7 396.6 569.5C399.2 562.0 399.1 561.9 389.2 562.2L380.5 562.5L378.7 568.5C377.7 571.8 376.0 576.9 374.9 579.8C373.9 582.6 372.0 587.6 370.9 590.8C367.9 598.9 367.5 599.5 365.5 599.5C364.1 599.5 363.0 597.4 360.8 591.0C359.3 586.3 357.4 581.1 356.6 579.5C355.9 577.9 353.9 573.4 352.2 569.5L349.2 562.5L339.5 562.5L329.8 562.5L325.4 574.4C323.0 581.0 321.0 587.1 321.0 588.1C321.0 589.0 320.1 592.2 319.1 595.2C317.2 600.2 314.8 608.5 312.1 619.0C311.5 621.5 310.3 625.9 309.5 628.8C308.7 631.7 308.0 634.3 308.0 634.5C308.0 635.7 323.8 634.9 324.8 633.8ZM607.9 633.6C609.0 632.2 612.2 622.8 611.6 622.3C611.5 622.1 604.5 621.7 596.1 621.3C577.2 620.5 576.9 620.2 581.3 607.0C582.2 604.5 584.3 597.5 586.0 591.5C587.7 585.5 590.0 577.4 591.1 573.5C594.8 560.5 595.6 562.0 584.6 562.0C577.7 562.0 574.8 562.4 574.6 563.2C574.5 563.9 573.5 566.8 572.6 569.5C571.6 572.2 570.2 576.8 569.5 579.5C568.7 582.2 566.5 589.2 564.6 595.0C556.0 620.8 552.8 632.0 553.3 633.4C554.2 635.6 606.1 635.8 607.9 633.6ZM675.8 633.4C677.0 632.6 678.0 631.2 678.0 630.4C678.0 629.6 680.0 622.8 682.4 615.2C684.8 607.7 687.8 598.1 689.0 594.0C693.3 579.5 695.1 573.5 696.7 568.2C697.6 565.4 698.1 562.7 697.7 562.4C697.4 562.0 694.0 561.6 690.3 561.4C681.4 560.8 678.8 562.1 677.5 568.0C676.9 570.5 675.8 574.5 674.9 577.0C671.8 585.5 670.8 588.5 669.5 593.0C668.7 595.5 667.5 599.5 666.7 602.0C665.9 604.5 664.2 610.1 663.0 614.5C661.8 618.9 660.2 624.0 659.4 625.8C657.9 629.3 657.6 633.2 658.7 634.3C660.1 635.7 673.5 635.0 675.8 633.4ZM781.8 632.0C789.8 629.2 797.3 622.1 799.1 615.7C801.0 609.1 800.7 602.4 798.4 599.2C796.2 596.2 785.4 590.5 780.0 589.5C778.1 589.2 774.3 587.6 771.7 585.9C767.4 583.2 766.9 582.6 767.2 579.7C767.4 577.2 768.3 576.1 771.5 574.3C777.3 571.0 782.1 571.3 789.5 575.4L795.7 578.8L801.1 575.1C807.9 570.4 808.1 569.0 802.9 565.2C795.8 559.9 786.2 558.4 773.3 560.4C761.2 562.2 753.9 566.2 748.6 573.7C744.6 579.4 743.9 587.9 747.0 592.8C749.2 596.3 757.3 600.6 765.9 603.0C773.0 604.9 778.0 608.5 778.0 611.8C778.0 621.8 762.8 625.0 751.4 617.4C748.6 615.5 745.5 614.0 744.6 614.0C742.3 614.0 737.0 617.7 734.1 621.3L731.6 624.3L735.1 627.2C738.5 630.0 740.1 630.9 747.0 633.7C752.6 635.9 773.8 634.9 781.8 632.0ZM859.9 634.1C861.3 633.2 867.0 619.9 867.0 617.6C867.0 615.0 872.2 605.0 874.0 604.0C877.5 602.1 893.5 602.8 896.1 604.9C898.4 606.7 898.4 606.9 897.1 614.6C896.4 619.0 895.4 623.3 894.9 624.2C894.4 625.1 894.0 627.6 894.0 629.7L894.0 633.6L901.8 633.8L909.6 634.0L911.2 630.7C914.3 624.2 918.0 614.3 919.0 609.9C919.5 607.5 921.1 601.5 922.5 596.5C924.0 591.5 925.7 585.0 926.5 582.0C927.2 579.0 928.2 575.4 928.8 574.0C931.7 566.8 932.4 562.9 930.9 561.9C928.7 560.5 915.3 560.8 914.3 562.2C913.2 564.0 911.1 569.6 909.5 575.2C908.8 577.8 907.1 581.8 905.8 584.2C903.1 589.1 901.5 589.7 889.8 589.9C877.9 590.1 876.4 587.5 880.5 574.0C884.3 561.5 884.2 561.3 872.9 561.0C865.3 560.9 865.0 561.1 862.6 569.5C861.7 572.8 860.5 576.9 859.9 578.5C859.3 580.1 858.2 583.8 857.4 586.5C856.7 589.2 855.0 595.1 853.7 599.5C852.3 603.9 850.0 611.5 848.6 616.3C847.2 621.2 845.3 626.7 844.5 628.7C842.5 633.4 842.6 633.8 845.2 634.3C849.4 635.1 858.5 635.0 859.9 634.1ZM102.2 585.6C102.9 584.5 105.4 580.7 107.7 577.1C110.1 573.5 115.1 566.0 119.0 560.5C122.8 555.0 127.3 548.4 129.0 545.8L132.0 541.0L113.5 541.0L95.0 541.0L95.0 568.8L95.0 596.5L98.0 592.0C99.6 589.5 101.6 586.6 102.2 585.6Z";
  const VB = { x: 48, y: 25, w: 1357, h: 719 };

  const split = d => d.match(/M[^M]*/g);
  const bbox = d => {
    const n = d.match(/-?\d+\.?\d*/g).map(Number);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < n.length; i += 2) {
      x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
      y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  document.documentElement.appendChild(svg);
  const lengthOf = d => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d); svg.appendChild(p);
    const len = p.getTotalLength(); p.remove(); return len;
  };
  const part = d => ({ d, path: new Path2D(d), box: bbox(d), len: lengthOf(d) });
  const n = split(NAVY), r = split(RED), w = split(WHITE);
  const YORK = [n[1], n[0] + n[4], n[2] + n[5], n[3]].map(part);
  const MANE = [part(n[9]), part(n[10])];
  const HEAD = part(n[6]), EYE = part(n[8]), JAW = part(n[7]);
  const LION = [...MANE, HEAD, EYE, JAW];
  const TOPBAR = part(r[8]), BANNER = part(r[0]);
  const HOLES = [r[2], r[4], r[1], r[5], r[6], r[3], r[7]].map(part);
  const LETTERS = [w[1], w[2], w[0], w[3], w[4], w[5], w[6]].map(part);
  const BASELINE = Math.max(...YORK.map(p => p.box.y + p.box.h)) + 1;
  const LION_WM = new Path2D(n[6] + n[7] + n[8] + n[9] + n[10]);
  svg.remove();
  const LOGO_RATIO = VB.h / VB.w;
  const LOGO_DONE = 4.2;   // logo timeline (seconds) after which it is static
  const LOGO_C = { navy: BRAND.navy, red: BRAND.red, white: "#FFFFFF", glint: BRAND.sun, shine: "rgba(255,255,255,0.55)" };

  /* Draws the logo at logo time t into lc (transform already maps logo units). */
  function drawLogoInto(lc, t, C) {
    let p = easeOut(prog(t, 0.15, 0.5));
    if (p > 0) {
      const b = TOPBAR.box;
      lc.save(); lc.beginPath(); lc.rect(b.x - 30, b.y - 5, (b.w + 60) * p, b.h + 10); lc.clip();
      lc.fillStyle = C.red; lc.fill(TOPBAR.path, "evenodd"); lc.restore();
    }
    YORK.forEach((Lt, i) => {
      const q = easeOut(prog(t, 0.35 + 0.09 * i, 0.6));
      if (q <= 0) return;
      lc.save(); lc.beginPath(); lc.rect(VB.x - 100, VB.y - 100, VB.w + 200, BASELINE - VB.y + 100); lc.clip();
      lc.translate(0, (1 - q) * 260); lc.fillStyle = C.navy; lc.fill(Lt.path, "evenodd"); lc.restore();
    });
    p = easeInOut(prog(t, 0.95, 0.55));
    if (p > 0) {
      const b = BANNER.box;
      lc.save(); lc.beginPath(); lc.rect(b.x - 10, b.y - 10, (b.w + 20) * p, b.h + 20); lc.clip();
      lc.fillStyle = C.red; lc.fill(BANNER.path); lc.restore();
    }
    HOLES.forEach((hole, i) => {
      const raw = prog(t, 1.3 + 0.065 * i, 0.45);
      if (raw <= 0) return;
      const k = 0.35 + 0.65 * easeBack(raw), c = hole.box;
      lc.save(); lc.translate(c.cx, c.cy); lc.scale(k, k); lc.translate(-c.cx, -c.cy);
      lc.globalAlpha = clamp(raw * 2.2);
      lc.fillStyle = C.white; lc.fill(hole.path); lc.fill(LETTERS[i].path, "evenodd");
      lc.restore();
    });
    const fillA = easeOut(prog(t, 2.45, 0.6));
    LION.forEach((Lp, i) => {
      const q = easeInOut(prog(t, 1.55 + 0.12 * i, 1.15));
      if (q <= 0 || fillA >= 1) return;
      lc.save(); lc.strokeStyle = C.navy; lc.lineWidth = 3; lc.lineJoin = "round";
      lc.setLineDash([Lp.len, Lp.len]); lc.lineDashOffset = Lp.len * (1 - q);
      lc.globalAlpha = 1 - fillA; lc.stroke(Lp.path); lc.restore();
    });
    if (fillA > 0) {
      lc.save(); lc.globalAlpha = fillA; lc.fillStyle = C.navy;
      MANE.forEach(m => lc.fill(m.path)); lc.fill(JAW.path); lc.fill(HEAD.path); lc.restore();
    }
    const e = prog(t, 2.95, 0.38);
    if (e > 0) {
      const b = EYE.box, k = Math.max(0.02, easeBack(e));
      lc.save(); lc.translate(b.cx, b.cy); lc.scale(1, k); lc.translate(-b.cx, -b.cy);
      lc.globalCompositeOperation = "destination-out"; lc.fill(EYE.path); lc.restore();
    }
    const g = prog(t, 3.15, 0.55);
    if (g > 0 && g < 1) {
      const b = EYE.box, rr = Math.sin(Math.PI * g) * 34;
      lc.save(); lc.translate(b.x + b.w * 0.8, b.y + b.h * 0.3); lc.rotate(g * 0.9);
      lc.fillStyle = C.glint; lc.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, len = i % 2 ? rr * 0.22 : rr; lc.lineTo(Math.sin(a) * len, -Math.cos(a) * len); }
      lc.closePath(); lc.fill(); lc.restore();
    }
    p = easeInOut(prog(t, 3.25, 0.75));
    if (p > 0 && p < 1) {
      const x = VB.x - 400 + (VB.w + 800) * p;
      lc.save(); lc.globalCompositeOperation = "source-atop";
      lc.translate(x, VB.y); lc.transform(1, 0, -0.35, 1, 0, 0);
      const gr = lc.createLinearGradient(-120, 0, 120, 0);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, C.shine); gr.addColorStop(1, "rgba(255,255,255,0)");
      lc.fillStyle = gr; lc.fillRect(-120, -200, 240, VB.h + 600); lc.restore();
    }
  }

  const logoScratch = document.createElement("canvas");
  const logoCache = new Map();
  /* Draw the logo (at logo time t) with its top-left at x,y and width w. */
  function drawLogo(ctx, t, x, y, w) {
    const done = t >= LOGO_DONE, key = Math.round(w);
    let b = done && logoCache.get(key);
    if (!b) {
      const pad = Math.ceil(w * 0.05), s = w / VB.w;
      const cw = Math.ceil(w + pad * 2), ch = Math.ceil(VB.h * s + pad * 2);
      const cv = done ? document.createElement("canvas") : logoScratch;
      if (cv.width !== cw) cv.width = cw;
      if (cv.height !== ch) cv.height = ch;
      const lc = cv.getContext("2d");
      lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, cw, ch);
      lc.globalCompositeOperation = "source-over"; lc.globalAlpha = 1;
      lc.setTransform(s, 0, 0, s, pad - VB.x * s, pad - VB.y * s);
      drawLogoInto(lc, done ? 99 : t, LOGO_C);
      b = { canvas: cv, pad };
      if (done) logoCache.set(key, b);
    }
    ctx.drawImage(b.canvas, x - b.pad, y - b.pad);
  }

  /* ---------- drawing helpers ---------- */
  function roundRect(ctx, x, y, w, h, rad) {
    const rr = Math.min(rad, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath();
  }
  function setFont(ctx, kind, size, weight) {
    ctx.font = kind === "display" ? `${size}px ${FONT.display}` : `${weight || 700} ${size}px ${FONT.sub}`;
  }
  function spacing(ctx, px) { if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`; }
  /* Fit a font size so text is no wider than maxW. */
  function fitSize(ctx, text, kind, size, maxW, weight) {
    setFont(ctx, kind, size, weight);
    const wd = ctx.measureText(text).width;
    return wd > maxW ? size * maxW / wd : size;
  }
  /* The site's red slanted "slab" (skewX -14deg), revealed left→right by p. */
  function slab(ctx, x, y, wd, ht, color, p = 1) {
    if (p <= 0) return;
    const mid = y + ht / 2;
    ctx.save(); ctx.translate(0, mid); ctx.transform(1, 0, Math.tan(-14 * Math.PI / 180), 1, 0, 0); ctx.translate(0, -mid);
    ctx.fillStyle = color; ctx.fillRect(x, y, wd * p, ht); ctx.restore();
  }
  /* Big display line that rises from behind a mask (p 0→1). */
  function riseText(ctx, text, x, baseline, size, color, p, align = "center") {
    if (p <= 0) return;
    setFont(ctx, "display", size);
    const wd = ctx.measureText(text).width, x0 = align === "center" ? x - wd / 2 : x;
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - size * 0.2, baseline - size * 0.82, wd + size * 0.4, size * 0.9); ctx.clip();
    ctx.fillStyle = color; ctx.textAlign = "left"; ctx.fillText(text, x0, baseline + (1 - easeOut(p)) * size * 0.85);
    ctx.restore();
    return wd;
  }
  /* White display text on a red slab: slab wipes in (p), text rises (q). */
  function slabText(ctx, text, x, baseline, size, p, q, { align = "center", bg = BRAND.red, fg = "#fff" } = {}) {
    setFont(ctx, "display", size);
    const wd = ctx.measureText(text).width, cap = size * 0.7, padX = size * 0.3, padY = size * 0.14;
    const x0 = align === "center" ? x - wd / 2 : x + padX;
    slab(ctx, x0 - padX, baseline - cap - padY, wd + padX * 2, cap + padY * 2, bg, easeInOut(p));
    if (q > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(x0 - padX, baseline - cap - padY, wd + padX * 2, cap + padY * 2); ctx.clip();
      ctx.fillStyle = fg; ctx.textAlign = "left"; ctx.fillText(text, x0, baseline + (1 - easeOut(q)) * (cap + padY * 2));
      ctx.restore();
    }
    return wd + padX * 2;
  }
  /* Rich text: "**words**" are highlighted. Returns wrapped lines of tokens. */
  function layoutRich(ctx, str, maxW) {
    const tokens = [];
    str.split("**").forEach((seg, i) => seg.split(" ").filter(Boolean).forEach(word => tokens.push({ word, hl: i % 2 === 1 })));
    const sp = ctx.measureText(" ").width, lines = [[]];
    let x = 0;
    tokens.forEach(tk => {
      tk.width = ctx.measureText(tk.word).width;
      const line = lines[lines.length - 1], prev = line[line.length - 1];
      if (prev && /^[,.!?;:]/.test(tk.word)) { tk.x = prev.x + prev.width; line.push(tk); x = tk.x + tk.width + sp; return; }   // no space before punctuation
      if (x > 0 && x + tk.width > maxW) { lines.push([]); x = 0; }
      tk.x = x; lines[lines.length - 1].push(tk); x += tk.width + sp;
    });
    return lines.map(l => ({ tokens: l, width: l.length ? l[l.length - 1].x + l[l.length - 1].width : 0 }));
  }
  function drawRich(ctx, lines, x, y, size, lineH, o) {
    const { align = "left", color = BRAND.navy, hlBg = BRAND.red, hlColor = "#fff", reveal = () => 1, hlP = 1, hideHl = false, hlText = null } = o || {};
    let idx = 0;
    ctx.textAlign = "left";
    lines.forEach((ln, li) => {
      const x0 = align === "center" ? x - ln.width / 2 : x, base = y + li * lineH;
      const runs = []; let run = null;
      ln.tokens.forEach(tk => {
        if (tk.hl) { if (!run) { run = { a: tk.x, b: tk.x + tk.width }; runs.push(run); } else run.b = tk.x + tk.width; }
        else run = null;
      });
      runs.forEach(rn => {
        if (hideHl) {      // quiz blank: just an underline
          ctx.fillStyle = BRAND.navy; ctx.globalAlpha = 0.85;
          ctx.fillRect(x0 + rn.a - size * 0.1, base + size * 0.14, rn.b - rn.a + size * 0.2, Math.max(3, size * 0.07));
          ctx.globalAlpha = 1;
        }
        if (hlP > 0 && hlBg) {
          ctx.globalAlpha = clamp(hlP);
          ctx.fillStyle = hlBg;
          const padX = size * 0.11, wd = (rn.b - rn.a + padX * 2) * easeOut(clamp(hlP));
          roundRect(ctx, x0 + rn.a - padX, base - size * 0.86, wd, size * 1.16, size * 0.16); ctx.fill();
          ctx.globalAlpha = 1;
        }
      });
      ln.tokens.forEach(tk => {
        const q = reveal(idx++);
        if (q <= 0 || (tk.hl && hideHl)) return;
        ctx.globalAlpha = clamp(q);
        ctx.fillStyle = tk.hl ? (hlText || (hlP > 0.5 ? hlColor : color)) : color;
        ctx.fillText(tk.word, x0 + tk.x, base + (1 - easeOut(clamp(q))) * size * 0.45);
      });
      ctx.globalAlpha = 1;
    });
  }
  function shadow(ctx, u, on = true, strength = 0.16) {
    ctx.shadowColor = on ? `rgba(7,27,58,${strength})` : "transparent";
    ctx.shadowBlur = on ? 40 * u : 0; ctx.shadowOffsetY = on ? 16 * u : 0;
  }

  /* ---------- audio: synthesised music + sound effects ---------- */
  let A = null, master = null, recDest = null, verb = null, bus = null, NOISE = null;
  let musicBus = null, voiceBus = null, route = null, VOICE = null, voiceBufs = null, voicePromise = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function initAudio() {
    if (A) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    A = new AC();
    const comp = A.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    master = A.createGain(); master.gain.value = 0.9;
    const out = A.createGain(); out.gain.value = 0.6;   // headroom: the loudest hit (logo drum) stays below full scale
    master.connect(comp).connect(out); out.connect(A.destination);
    recDest = A.createMediaStreamDestination(); out.connect(recDest);
    const len = A.sampleRate * 2.4, ir = A.createBuffer(2, len, A.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb = A.createConvolver(); verb.buffer = ir;
    const vg = A.createGain(); vg.gain.value = 0.28; verb.connect(vg).connect(master);
    NOISE = A.createBuffer(1, A.sampleRate * 2, A.sampleRate);
    const nd = NOISE.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  function startBus() {
    bus = A.createGain(); bus.connect(master); bus.connect(verb);
    musicBus = A.createGain(); musicBus.connect(bus);
    voiceBus = A.createGain(); voiceBus.connect(master);       // voice: no reverb
  }
  function stopBus() {
    if (!bus) return;
    [bus, voiceBus].forEach(b => { b.gain.setTargetAtTime(0, A.currentTime, 0.03); setTimeout(() => b.disconnect(), 400); });
    bus = musicBus = voiceBus = null;
  }
  /* Music cues play through musicBus so they can be ducked under the voice. */
  function music(fn) { route = musicBus; try { fn(); } finally { route = null; } }
  /* Voice-over clips: base64 audio (from tools/make-voice.py), decoded once. */
  function ensureVoices() {
    if (!VOICE || !A) return Promise.resolve();
    if (!voicePromise) {
      voiceBufs = {};
      voicePromise = Promise.all(Object.entries(VOICE.clips).map(([id, c]) => {
        const bin = atob(c.data), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Promise(res => A.decodeAudioData(bytes.buffer, b => { voiceBufs[id] = b; res(); }, () => res()));
      }));
    }
    return voicePromise;
  }
  function playVoice(T, id, offset = 0) {
    const buf = voiceBufs && voiceBufs[id];
    if (!bus || !buf || offset >= buf.duration) return;
    const s = A.createBufferSource(); s.buffer = buf;
    const g = A.createGain(); g.gain.value = VOICE.gain || 1;
    s.connect(g).connect(voiceBus); s.start(T, offset);
    const end = T + buf.duration - offset;
    musicBus.gain.setTargetAtTime(0.32, Math.max(A.currentTime, T - 0.2), 0.08);
    musicBus.gain.setTargetAtTime(1, end + 0.1, 0.35);
  }
  function tone(T, f, { type = "sine", a = 0.005, d = 0.5, gain = 0.2, to = null, glide = 0.2 } = {}) {
    if (!bus) return;
    const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, T);
    if (to) o.frequency.exponentialRampToValueAtTime(to, T + glide);
    const g = A.createGain();
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(gain, T + a); g.gain.exponentialRampToValueAtTime(0.0001, T + a + d);
    o.connect(g).connect(route || bus); o.start(T); o.stop(T + a + d + 0.05);
  }
  function noise(T, dur, { gain = 0.2, type = "bandpass", f0 = 400, f1 = 4000, q = 1.2, a = dur * 0.7 } = {}) {
    if (!bus) return;
    const s = A.createBufferSource(); s.buffer = NOISE;
    const f = A.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + dur);
    const g = A.createGain();
    g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(gain, T + a); g.gain.exponentialRampToValueAtTime(0.0001, T + dur);
    s.connect(f).connect(g).connect(route || bus); s.start(T); s.stop(T + dur + 0.05);
  }
  function pad(T, dur, notes, { gain = 0.04, lp0 = 600, lp1 = 1800, a = 0.3, r = 0.6 } = {}) {
    if (!bus) return;
    const f = A.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 0.7;
    f.frequency.setValueAtTime(lp0, T); f.frequency.linearRampToValueAtTime(lp1, T + Math.min(dur, 1.2));
    const g = A.createGain();
    g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(gain, T + a);
    g.gain.setValueAtTime(gain, T + dur); g.gain.linearRampToValueAtTime(0.0001, T + dur + r);
    f.connect(g).connect(route || bus);
    notes.forEach(m => [-7, 7].forEach(det => {
      const o = A.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = det;
      o.connect(f); o.start(T); o.stop(T + dur + r + 0.1);
    }));
  }
  /* Bowed string (violin-like): two detuned saws through a soft low-pass, with gentle vibrato after the attack. */
  function bow(T, f, { gain = 0.05, d = 0.5, a = 0.05, r = 0.12, lp = 2200 } = {}) {
    if (!bus) return;
    const flt = A.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = lp; flt.Q.value = 0.8;
    const g = A.createGain();
    g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(gain, T + a);
    g.gain.setValueAtTime(gain * 0.85, T + Math.max(a, d - r)); g.gain.linearRampToValueAtTime(0.0001, T + d + r);
    const lfo = A.createOscillator(), lg = A.createGain(); lfo.frequency.value = 5.4;
    lg.gain.setValueAtTime(0, T); lg.gain.linearRampToValueAtTime(f * 0.006, T + Math.min(0.35, d));
    lfo.connect(lg);
    [-5, 5].forEach(det => {
      const o = A.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = det;
      lg.connect(o.frequency); o.connect(flt); o.start(T); o.stop(T + d + r + 0.05);
    });
    lfo.start(T); lfo.stop(T + d + r + 0.05);
    flt.connect(g).connect(route || bus);
  }
  const kick = (T, gain = 0.8) => { tone(T, 150, { to: 42, glide: 0.18, d: 0.4, gain }); noise(T, 0.03, { gain: gain * 0.12, type: "highpass", f0: 3000, f1: 3000, a: 0.002 }); };
  const pluck = (T, m, gain = 0.12) => { tone(T, hz(m), { type: "triangle", d: 0.45, gain }); tone(T, hz(m + 12), { d: 0.25, gain: gain * 0.35 }); };
  const bell = (T, m, gain = 0.1) => { tone(T, hz(m), { d: 1.6, gain }); tone(T, hz(m) * 2.76, { d: 0.8, gain: gain * 0.4 }); tone(T, hz(m) * 5.4, { d: 0.4, gain: gain * 0.2 }); };
  const hat = (T, gain = 0.04) => noise(T, 0.05, { gain, type: "highpass", f0: 7000, f1: 7000, a: 0.002 });
  const bass = (T, m, d = 0.85, gain = 0.22) => tone(T, hz(m), { type: "triangle", a: 0.01, d, gain });

  const SFX = {
    whoosh: (T, g = 0.09) => noise(T, 0.5, { gain: g, f0: 500, f1: 5500, a: 0.32 }),
    pop: (T, m = 79, g = 0.09) => { tone(T, hz(m), { type: "triangle", d: 0.2, gain: g }); tone(T, hz(m + 12), { d: 0.12, gain: g * 0.4 }); },
    pluck: (T, m, g = 0.08) => pluck(T, m, g),
    ding: (T, m = 86, g = 0.06) => bell(T, m, g),
    tick: (T, g = 0.05) => { tone(T, 1900, { d: 0.035, gain: g }); tone(T, 950, { d: 0.05, gain: g * 0.5 }); },
    correct: T => { [74, 78, 81, 86].forEach((m, i) => pluck(T + i * 0.07, m, 0.09)); bell(T + 0.3, 90, 0.05); },
    impact: (T, g = 0.6) => { kick(T, g); tone(T, 55, { d: 1.0, gain: g * 0.4 }); },
    /* The logo sting (same notes as the logo animation), sped up by `speed`. */
    sting(T, speed = 1) {
      const at = x => T + x / speed;
      noise(at(0.0), 0.6 / speed, { gain: 0.12, f0: 300, f1: 3500, a: 0.45 / speed });
      [38, 40, 42, 45].forEach((m, i) => { const t = at(0.35 + 0.09 * i + 0.2); kick(t, 0.5); tone(t, hz(m + 12), { type: "triangle", d: 0.3, gain: 0.1 }); });
      noise(at(0.9), 0.55 / speed, { gain: 0.1, f0: 600, f1: 5000, a: 0.35 / speed });
      [74, 76, 78, 81, 83, 86, 88].forEach((m, i) => pluck(at(1.33 + 0.065 * i), m, 0.1));
      pad(at(1.5), 0.95 / speed, [50, 57, 62, 66], { gain: 0.03, lp0: 300, lp1: 2600, a: 0.9 / speed, r: 0.05 });
      noise(at(1.6), 0.85 / speed, { gain: 0.07, f0: 200, f1: 6000, a: 0.8 / speed });
      kick(at(2.45), 1.0); tone(at(2.45), 55, { d: 1.2, gain: 0.45 });
      noise(at(2.45), 0.6, { gain: 0.1, type: "lowpass", f0: 2500, f1: 200, a: 0.005 });
      pad(at(2.45), 1.0, [38, 50, 57, 62, 66, 69, 76], { gain: 0.04, lp0: 2400, lp1: 1300, a: 0.02, r: 0.5 });
      bell(at(2.98), 93, 0.08);
      [81, 86, 90, 93, 98].forEach((m, i) => tone(at(3.25 + 0.05 * i), hz(m), { d: 0.5, gain: 0.035 }));
    },
    /* Guzheng-style glissando up the D major pentatonic (D E F# A B), for scene changes. */
    zheng(T, g = 0.05) {
      [62, 64, 66, 69, 71, 74, 76, 78, 81].forEach((m, i) => {
        const t = T + i * 0.032;
        tone(t, hz(m) * 1.012, { type: "triangle", a: 0.002, d: 0.7, gain: g * (0.6 + i * 0.05), to: hz(m), glide: 0.05 });
      });
    },
    /* Final resolving chord for the end card. */
    finale(T, g = 1) {   // g: overall level (1 = full)
      kick(T, 0.7 * g); tone(T, 55, { d: 1.4, gain: 0.3 * g });
      pad(T, 3.2, [38, 50, 57, 62, 66, 69, 76], { gain: 0.04 * g, lp0: 1800, lp1: 1100, a: 0.05, r: 1.2 });
      bass(T, 38, 3.5, 0.2 * g); bell(T + 0.05, 86, 0.07 * g); bell(T + 1.2, 93, 0.04 * g);
    },
    /* A voice-over cue: { t, voice } plays clip `id` at time t (and resumes mid-clip when playback starts inside it). */
    voice: (t, id) => ({ t, voice: id, fn: T => playVoice(T, id) }),
    /* Relaxed lo-fi tune (84 bpm, D major, same key as the logo sting) with a light pentatonic melody.
       sections: [{ from, mode }] in time order; mode is "intro" (keys + pad), "groove" (+ bass and soft drums),
       "melody" (groove + a bell melody on alternate 4-bar phrases) or "break" (soft pad and bass only).
       The chords run continuously from `from` to `to`, so section changes never break the harmony. */
    song(from, to, sections = []) {
      const out = [], beat = 60 / 84, bar = beat * 4, G = 2.6;   // G: overall music level
      const add = (t, fn) => { if (t < to - 0.05) out.push({ t, fn: T => music(() => fn(T)) }); };
      const CH = [
        { keys: [62, 66, 69, 73], bass: 38, pad: [50, 57, 62, 66] },   // Dmaj7
        { keys: [59, 62, 66, 69], bass: 47, pad: [47, 54, 59, 62] },   // Bm7
        { keys: [59, 62, 66, 67], bass: 43, pad: [43, 50, 55, 59] },   // Gmaj7
        { keys: [57, 62, 64, 67], bass: 45, pad: [45, 52, 57, 64], turn: [57, 61, 64, 67] },   // A7sus4 → A7
      ];
      const MEL = [   // [beat, midi, length in beats] on the D major pentatonic (D E F# A B)
        [[0, 81, 1], [1, 78, 0.5], [1.5, 76, 0.5], [2, 78, 1.6]],
        [[0.5, 74, 0.5], [1, 78, 1], [2, 83, 1.4], [3.5, 81, 0.5]],
        [[0, 83, 1], [1, 81, 0.5], [1.5, 78, 0.5], [2, 74, 2]],
        [[0, 76, 1], [1, 81, 1], [2, 83, 0.5], [2.5, 81, 0.5], [3, 76, 1]],
      ];
      const keys = (T, notes, g, len) => notes.forEach(m => {
        tone(T, hz(m), { a: 0.012, d: len, gain: g * G });
        tone(T, hz(m) * 2, { a: 0.004, d: len * 0.3, gain: g * G * 0.22 });
      });
      const mallet = (T, m, g, len) => {
        tone(T, hz(m), { type: "triangle", a: 0.004, d: Math.max(0.5, len), gain: g * G });
        tone(T, hz(m) * 2, { a: 0.002, d: 0.35, gain: g * G * 0.3 });
        tone(T, hz(m) * 3.01, { a: 0.001, d: 0.12, gain: g * G * 0.12 });
      };
      const snare = (T, g) => { g *= G; noise(T, 0.16, { gain: g, f0: 1900, f1: 1200, q: 0.9, a: 0.003 }); tone(T, 190, { to: 150, glide: 0.08, d: 0.08, gain: g * 0.5 }); };
      const modeAt = t => { let m = "groove"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      let k = 0;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 4], mode = modeAt(t), len = Math.min(bar, to - t);
        const b = x => t + x * beat;
        add(t, T => pad(T, Math.max(0.3, len - 0.2), ch.pad, { gain: (mode === "break" ? 0.014 : mode === "intro" ? 0.016 : 0.011) * G, lp0: 700, lp1: 1100, a: 0.4, r: 0.5 }));
        if (mode === "intro" || mode === "break") {
          add(t, T => keys(T, ch.keys, mode === "break" ? 0.016 : 0.028, bar * 0.9));
          if (mode === "break") add(t, T => bass(T, ch.bass, bar * 0.85, 0.12 * G));
          for (let i = 0; i < 4; i++) if (mode === "intro") add(b(i + 0.62), T => hat(T, 0.008 * G));
          continue;
        }
        // keys: soft stabs, with a turnaround to A7 at the end of the 4th bar
        add(b(0), T => keys(T, ch.keys, 0.024, beat * 1.4));
        add(b(1.5), T => keys(T, ch.keys, 0.016, beat * 0.9));
        add(b(2.5), T => keys(T, ch.turn && len > beat * 3 ? ch.turn : ch.keys, 0.02, beat * 1.3));
        // bass
        [[0, 0, 1.2, 0.15], [1.5, 0, 0.4, 0.1], [2, 7, 0.9, 0.12], [3.5, 12, 0.4, 0.09]].forEach(([x, iv, d, g]) => add(b(x), T => bass(T, ch.bass + iv, beat * d, g * G)));
        // drums: kick on 1 and the "and" of 3, soft snare on 2 and 4, swung hats
        add(b(0), T => kick(T, 0.3 * G)); add(b(2.5), T => kick(T, 0.22 * G));
        add(b(1), T => snare(T, 0.045)); add(b(3), T => snare(T, 0.045));
        for (let i = 0; i < 4; i++) { add(b(i), T => hat(T, 0.012 * G)); add(b(i + 0.62), T => hat(T, 0.018 * G)); }
        // melody on every other 4-bar phrase
        if (mode === "melody" && Math.floor(k / 4) % 2 === 1)
          MEL[k % 4].forEach(([x, m, d]) => add(b(x), T => mallet(T, m, 0.045, beat * d)));
      }
      return out;
    },
    /* Upbeat pop groove (default 104 bpm, D major: D – A – Bm – G) for videos without voice-over.
       sections: [{ from, mode }] in time order. Modes: "groove" (drums, bouncy bass, offbeat chords),
       "lift" (+ sparkly arpeggio), "melody" (+ a catchy pentatonic hook on alternate 4-bar phrases,
       arpeggio in between) and "break" (lighter: kick on 1, soft hats, long bass, pad).
       A cymbal crash marks each new section and a sweep builds into "melody" sections.
       The bar grid starts at `from`, so pages can put their animations on the beat. */
    groove(from, to, sections = [], { bpm = 104 } = {}) {
      const out = [], beat = 60 / bpm, bar = beat * 4;
      const add = (t, fn) => { if (t < to - 0.05 && t >= from - 0.01) out.push({ t, fn: T => music(() => fn(T)) }); };
      const CH = [
        { stab: [66, 69, 74], bass: 38, arp: [74, 78, 81, 86], pad: [50, 57, 62, 66] },   // D
        { stab: [64, 69, 73], bass: 45, arp: [73, 76, 81, 85], pad: [45, 52, 57, 61] },   // A
        { stab: [66, 71, 74], bass: 47, arp: [74, 78, 83, 86], pad: [47, 54, 59, 62] },   // Bm
        { stab: [67, 71, 74], bass: 43, arp: [74, 79, 83, 86], pad: [43, 50, 55, 59] },   // G
      ];
      const HOOK = [   // [beat, midi, length in beats], D major pentatonic, kept in a mid range (D5–B5) so it never gets shrill
        [[0, 78, 0.5], [0.5, 81, 0.5], [1, 83, 1], [2.5, 81, 0.5], [3, 78, 1]],
        [[0, 76, 0.5], [0.5, 78, 0.5], [1, 81, 1.5], [3, 76, 1]],
        [[0, 74, 0.5], [0.5, 78, 0.5], [1, 81, 1], [2.5, 78, 0.5], [3, 74, 1]],
        [[0, 83, 0.5], [0.5, 81, 0.5], [1, 78, 1], [2, 76, 0.5], [2.5, 74, 1.5]],
      ];
      const clap = (T, g) => [0, 0.011, 0.022].forEach((d, i) => noise(T + d, i === 2 ? 0.18 : 0.03, { gain: g, f0: 1500, f1: 1100, q: 1.4, a: 0.002 }));
      const openHat = (T, g) => noise(T, 0.28, { gain: g, type: "highpass", f0: 7500, f1: 7500, a: 0.004 });
      const stab = (T, notes, g) => notes.forEach(m => { tone(T, hz(m), { type: "triangle", a: 0.004, d: beat * 0.38, gain: g }); tone(T, hz(m) * 2, { a: 0.002, d: beat * 0.2, gain: g * 0.35 }); });
      const lead = (T, m, g, len) => {          // soft lead: notes end before the next one starts, few overtones
        const d = Math.max(0.22, len * 0.85);
        tone(T, hz(m), { type: "triangle", a: 0.006, d, gain: g });
        tone(T, hz(m) * 2, { a: 0.004, d: d * 0.5, gain: g * 0.18 });
      };
      const crash = T => noise(T, 1.4, { gain: 0.028, type: "highpass", f0: 3800, f1: 2400, a: 0.006 });   // soft cymbal, not shrill
      const riser = (T, len) => noise(T, len, { gain: 0.045, f0: 300, f1: 6000, q: 1.6, a: len * 0.95 });
      const modeAt = t => { let m = "groove"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      let k = 0, prevMode = null;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 4], mode = modeAt(t), next = modeAt(t + bar), len = Math.min(bar, to - t);
        const b = x => t + x * beat;
        if (mode !== prevMode) add(t, crash);
        if (next !== mode && next === "melody" && len >= bar) add(t, T => riser(T, bar));
        prevMode = mode;
        add(t, T => pad(T, Math.max(0.3, len - 0.15), ch.pad, { gain: mode === "break" ? 0.02 : 0.012, lp0: 800, lp1: 1500, a: 0.2, r: 0.4 }));
        if (mode === "break") {
          add(b(0), T => kick(T, 0.42)); add(b(0), T => stab(T, ch.stab, 0.03));
          add(b(0), T => bass(T, ch.bass, bar * 0.8, 0.16));
          for (let i = 0; i < 8; i++) add(b(i / 2), T => hat(T, i % 2 ? 0.022 : 0.012));
          continue;
        }
        // drums: kick on 1, 2-and, 3; claps on 2 and 4; 8th hats with an open hat at the end of the bar
        [0, 1.5, 2].forEach(x => add(b(x), T => kick(T, x ? 0.4 : 0.5)));
        [1, 3].forEach(x => add(b(x), T => clap(T, 0.085)));
        for (let i = 0; i < 8; i++) if (i !== 7) add(b(i / 2), T => hat(T, i % 2 ? 0.032 : 0.018));
        add(b(3.5), T => openHat(T, 0.03));
        // bouncy octave bass in 8ths
        for (let i = 0; i < 8; i++) add(b(i / 2), T => bass(T, ch.bass + (i % 2 ? 12 : 0), beat * 0.42, i % 2 ? 0.11 : 0.16));
        // offbeat chord stabs
        for (let i = 0; i < 4; i++) add(b(i + 0.5), T => stab(T, ch.stab, 0.028));
        // arpeggio / hook
        const hookBar = mode === "melody" && Math.floor(k / 4) % 2 === 1;
        if (hookBar) HOOK[k % 4].forEach(([x, m, d]) => add(b(x), T => lead(T, m, 0.07, beat * d)));
        else if (mode === "lift" || mode === "melody") for (let i = 0; i < 8; i++) add(b(i / 2), T => pluck(T, ch.arp[i % 4], 0.022));
      }
      return out;
    },
    /* Nordic pop tune (default 108 bpm, B minor / D major: Bm – G – D – A): airy pad over an open-fifth
       drone, a music-box arpeggio, a soft four-on-the-floor kick with finger snaps, and a celesta-like hook.
       Same key as the logo sting. sections: [{ from, mode }]; modes: "intro" (drone, pad, music box),
       "lift" (+ kick and snaps), "groove" (+ bass), "melody" (+ hook on alternate 4-bar phrases), "break"
       (pad, drone and music box only). A soft wind swell marks each new section. */
    nordic(from, to, sections = [], { bpm = 108 } = {}) {
      const out = [], beat = 60 / bpm, bar = beat * 4;
      const add = (t, fn) => { if (t < to - 0.05 && t >= from - 0.01) out.push({ t, fn: T => music(() => fn(T)) }); };
      const CH = [
        { pad: [47, 54, 59, 62], bass: 47, box: [71, 74, 78, 83] },   // Bm
        { pad: [43, 50, 55, 59], bass: 43, box: [71, 74, 79, 83] },   // G
        { pad: [50, 57, 62, 66], bass: 38, box: [69, 74, 78, 81] },   // D
        { pad: [45, 52, 57, 61], bass: 45, box: [69, 73, 76, 81] },   // A
      ];
      const HOOK = [   // [beat, midi, length in beats], mid range only
        [[0, 78, 1], [1, 76, 0.5], [1.5, 74, 0.5], [2, 78, 1.5], [3.5, 81, 0.5]],
        [[0, 83, 1], [1, 81, 0.5], [1.5, 78, 0.5], [2, 74, 2]],
        [[0, 74, 0.5], [0.5, 76, 0.5], [1, 78, 1], [2, 81, 1], [3, 78, 1]],
        [[0, 76, 1.5], [1.5, 78, 0.5], [2, 76, 1], [3, 73, 1]],
      ];
      const celesta = (T, m, g, len) => {
        tone(T, hz(m), { a: 0.003, d: len + 0.5, gain: g });
        tone(T, hz(m) * 2, { a: 0.002, d: 0.35, gain: g * 0.22 });
      };
      const box = (T, m, g) => { tone(T, hz(m), { type: "triangle", a: 0.002, d: 0.32, gain: g }); tone(T, hz(m) * 2, { a: 0.001, d: 0.12, gain: g * 0.18 }); };
      const snap = (T, g) => { noise(T, 0.07, { gain: g, f0: 2600, f1: 1800, q: 2.2, a: 0.002 }); noise(T + 0.012, 0.05, { gain: g * 0.5, f0: 3200, f1: 2200, q: 2, a: 0.002 }); };
      const wind = (T, len) => noise(T, len, { gain: 0.03, type: "lowpass", f0: 300, f1: 1400, q: 0.6, a: len * 0.6 });
      const modeAt = t => { let m = "groove"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      let k = 0, prev = null;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 4], mode = modeAt(t), len = Math.min(bar, to - t);
        const b = x => t + x * beat;
        if (mode !== prev) add(t, T => wind(T, bar * 1.5));
        prev = mode;
        add(t, T => pad(T, Math.max(0.3, len - 0.1), ch.pad, { gain: mode === "intro" || mode === "break" ? 0.02 : 0.014, lp0: 700, lp1: 1600, a: 0.5, r: 0.6 }));
        add(t, T => pad(T, Math.max(0.3, len - 0.1), [38, 45], { gain: 0.012, lp0: 400, lp1: 600, a: 0.6, r: 0.6 }));   // open-fifth drone (D–A)
        // music box: 8ths, a little quieter when the hook plays
        const hookBar = mode === "melody" && Math.floor(k / 4) % 2 === 1;
        for (let i = 0; i < 8; i++) add(b(i / 2), T => box(T, ch.box[(i * 3) % 4], hookBar ? 0.016 : 0.026));
        if (mode === "intro" || mode === "break") continue;
        // soft four-on-the-floor kick, finger snaps on 2 and 4, light offbeat hats
        for (let i = 0; i < 4; i++) add(b(i), T => kick(T, i % 2 ? 0.3 : 0.38));
        [1, 3].forEach(x => add(b(x), T => snap(T, 0.07)));
        for (let i = 0; i < 4; i++) add(b(i + 0.5), T => hat(T, 0.022));
        if (mode === "lift") continue;
        // warm bass
        [[0, 1.2, 0.17], [1.5, 0.4, 0.11], [2, 1.2, 0.15], [3.5, 0.4, 0.1]].forEach(([x, d, g]) => add(b(x), T => bass(T, ch.bass, beat * d, g)));
        if (hookBar) HOOK[k % 4].forEach(([x, m, d]) => add(b(x), T => celesta(T, m, 0.06, beat * d)));
      }
      return out;
    },
    /* Inspiring anthem (default 96 bpm, D major, descending bass D – A/C# – Bm – G) for brand films.
       Piano arpeggios over a warm string pad, growing section by section. sections: [{ from, mode }]; modes:
       "intro" (piano + pad), "rise" (+ heartbeat kick and long bass), "build" (+ soft beat, hats, moving bass),
       "anthem" (+ claps, fuller drums and a bell melody; a sweep builds into it). */
    anthem(from, to, sections = [], { bpm = 96, burmese = false } = {}) {   // burmese: saung-style harp + si (bell) and wa (clapper)
      const out = [], beat = 60 / bpm, bar = beat * 4;
      const add = (t, fn) => { if (t < to - 0.05 && t >= from - 0.01) out.push({ t, fn: T => music(() => fn(T)) }); };
      const CH = [
        { bass: 50, pad: [57, 62, 66, 69], arp: [62, 66, 69, 74, 78, 74, 69, 66] },   // D
        { bass: 49, pad: [57, 61, 64, 69], arp: [61, 64, 69, 73, 76, 73, 69, 64] },   // A/C#
        { bass: 47, pad: [54, 59, 62, 66], arp: [59, 62, 66, 71, 74, 71, 66, 62] },   // Bm
        { bass: 43, pad: [55, 59, 62, 67], arp: [55, 62, 67, 71, 74, 71, 67, 62] },   // G
      ];
      const HOOK = [
        [[0, 78, 1], [1, 81, 1], [2, 83, 1.5], [3.5, 81, 0.5]],
        [[0, 81, 1.5], [1.5, 78, 0.5], [2, 76, 2]],
        [[0, 74, 1], [1, 78, 1], [2, 81, 1.5], [3.5, 78, 0.5]],
        [[0, 78, 1], [1, 76, 1], [2, 74, 2]],
      ];
      const piano = burmese
        ? (T, m, g, len) => {          // saung (Burmese harp): bright pluck with a tiny pitch settle
            tone(T, hz(m) * 1.012, { type: "triangle", a: 0.002, d: len * 0.75, gain: g * 1.1, to: hz(m), glide: 0.05 });
            tone(T, hz(m) * 2, { a: 0.001, d: 0.12, gain: g * 0.2 });
          }
        : (T, m, g, len) => {
            tone(T, hz(m), { a: 0.004, d: len, gain: g });
            tone(T, hz(m) * 2, { a: 0.003, d: len * 0.45, gain: g * 0.25 });
            tone(T, hz(m) * 3, { a: 0.002, d: 0.18, gain: g * 0.08 });
          };
      const si = (T, g) => { tone(T, hz(86), { a: 0.001, d: 0.22, gain: g }); tone(T, hz(86) * 2.4, { a: 0.001, d: 0.06, gain: g * 0.15 }); };   // small bell
      const wa = (T, g) => noise(T, 0.05, { gain: g, f0: 1100, f1: 900, q: 3, a: 0.001 });                                           // bamboo clapper
      const bell = (T, m, g, len) => { tone(T, hz(m), { a: 0.003, d: len + 0.6, gain: g }); tone(T, hz(m) * 2, { a: 0.002, d: 0.4, gain: g * 0.2 }); };
      const clap = (T, g) => [0, 0.011, 0.022].forEach((d, i) => noise(T + d, i === 2 ? 0.16 : 0.03, { gain: g, f0: 1500, f1: 1100, q: 1.4, a: 0.002 }));
      const swell = (T, len) => noise(T, len, { gain: 0.04, f0: 300, f1: 5000, q: 1.4, a: len * 0.95 });
      const cym = T => noise(T, 1.4, { gain: 0.026, type: "highpass", f0: 3800, f1: 2400, a: 0.006 });
      const modeAt = t => { let m = "intro"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      const rank = { intro: 0, rise: 1, build: 2, anthem: 3 };
      let k = 0, prev = null;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 4], mode = modeAt(t), next = modeAt(t + bar), len = Math.min(bar, to - t), r = rank[mode];
        const b = x => t + x * beat;
        if (prev !== null && mode !== prev && r >= 2) add(t, cym);
        if (next !== mode && next === "anthem" && len >= bar) add(t, T => swell(T, bar));
        prev = mode;
        add(t, T => pad(T, Math.max(0.3, len - 0.1), ch.pad, { gain: 0.014 + r * 0.002, lp0: 600, lp1: 1200 + r * 300, a: 0.8, r: 0.8 }));
        // piano: 8th-note arpeggio (quarter notes in the intro's first bar for a gentle start)
        for (let i = 0; i < 8; i++) {
          if (mode === "intro" && k === 0 && i % 2) continue;
          add(b(i / 2), T => piano(T, ch.arp[i], i === 0 ? 0.05 : 0.034, beat * 1.4));
        }
        if (r >= 1) add(b(0), T => bass(T, ch.bass - 12, bar * 0.9, 0.12));
        if (burmese) {                 // si on the off-beats, wa on the main beats (quieter in calm sections)
          const lv = r === 0 ? 0.5 : r === 1 ? 0.7 : 1;
          [1, 3].forEach(x => add(b(x), T => si(T, 0.03 * lv)));
          if (r >= 1) [0, 2].forEach(x => add(b(x), T => wa(T, 0.05 * lv)));
        }
        if (r === 1) { add(b(0), T => kick(T, 0.32)); add(b(0.35), T => kick(T, 0.2)); }        // heartbeat
        if (r >= 2) {
          [0, 2].forEach(x => add(b(x), T => kick(T, 0.38)));
          add(b(2.5), T => kick(T, 0.24));
          for (let i = 0; i < 4; i++) add(b(i + 0.5), T => hat(T, 0.02));
          add(b(1.5), T => bass(T, ch.bass - 12, beat * 0.4, 0.09)); add(b(3), T => bass(T, ch.bass, beat * 0.8, 0.08));
        }
        if (r >= 3) {
          [1, 3].forEach(x => add(b(x), T => clap(T, 0.075)));
          [1, 3].forEach(x => add(b(x), T => kick(T, 0.26)));
          if (Math.floor(k / 4) % 2 === 0) HOOK[k % 4].forEach(([x, m, d]) => add(b(x), T => bell(T, m, 0.055, beat * d)));
        }
      }
      return out;
    },
    /* Branyo-style folk tune (default 116 bpm, D major: D – G – A – D | G – D – A – D), in the spirit of
       Kristang songs such as "Jinkli Nona" (original melody): a violin lead, strummed guitar, rebana drum
       ("dum" and "tak") and tambourine. sections: [{ from, mode }]; modes: "intro" (guitar + tambourine),
       "groove" (+ rebana and bass), "melody" (+ violin tune), "night" (lighter, with soft twinkling chimes and
       the tune) and "break" (guitar, bass and chimes only). The bar grid starts at `from`.
       sg: true adds a Singapore mix: guzheng replies to the violin (Chinese), kompang offbeats (Malay)
       and short tabla fills every 4th bar (Indian). */
    branyo(from, to, sections = [], { bpm = 116, sg = false } = {}) {   // sg: Singapore mix (guzheng answers, kompang, tabla fills)
      const out = [], beat = 60 / bpm, bar = beat * 4;
      const add = (t, fn) => { if (t < to - 0.05 && t >= from - 0.01) out.push({ t, fn: T => music(() => fn(T)) }); };
      const D = { strum: [50, 57, 62, 66], bass: 38 }, G = { strum: [55, 59, 62, 67], bass: 43 }, A7 = { strum: [52, 57, 61, 64], bass: 45 };
      const CH = [D, G, A7, D, G, D, A7, D];
      const TUNE = [   // [beat, midi, length in beats]: two 4-bar phrases, D5–B5 range so it stays warm
        [[0, 78, 0.5], [0.5, 81, 0.5], [1, 81, 1], [2, 78, 0.5], [2.5, 76, 0.5], [3, 74, 1]],
        [[0, 79, 0.5], [0.5, 83, 0.5], [1, 83, 1], [2, 81, 0.5], [2.5, 79, 0.5], [3, 78, 1]],
        [[0, 76, 0.5], [0.5, 78, 0.5], [1, 79, 0.5], [1.5, 81, 0.5], [2, 79, 0.5], [2.5, 78, 0.5], [3, 76, 1]],
        [[0, 74, 1.5], [1.5, 73, 0.5], [2, 74, 2]],
        [[0, 83, 1], [1, 81, 0.5], [1.5, 79, 0.5], [2, 83, 1], [3, 81, 1]],
        [[0, 78, 0.5], [0.5, 79, 0.5], [1, 81, 1], [2, 78, 1], [3, 74, 1]],
        [[0, 76, 0.5], [0.5, 76, 0.5], [1, 78, 0.5], [1.5, 79, 0.5], [2, 81, 1], [3, 73, 1]],
        [[0, 74, 2], [2, 69, 0.5], [2.5, 73, 0.5], [3, 74, 1]],
      ];
      const strum = (T, notes, g, up = false) => (up ? [...notes].reverse() : notes).forEach((m, i) => {
        tone(T + i * 0.011, hz(m), { type: "triangle", a: 0.003, d: beat * 0.55, gain: g });
        tone(T + i * 0.011, hz(m) * 2, { a: 0.002, d: beat * 0.18, gain: g * 0.25 });
      });
      const dum = (T, g) => { tone(T, 120, { to: 70, glide: 0.12, d: 0.28, gain: g }); noise(T, 0.04, { gain: g * 0.15, type: "lowpass", f0: 900, f1: 400, a: 0.002 }); };
      const tak = (T, g) => { noise(T, 0.06, { gain: g, f0: 2400, f1: 1600, q: 1.6, a: 0.002 }); tone(T, 330, { d: 0.05, gain: g * 0.3 }); };
      const tamb = (T, g, long = false) => { noise(T, long ? 0.2 : 0.07, { gain: g, type: "highpass", f0: 6500, f1: 5500, a: 0.003 }); noise(T + 0.018, 0.05, { gain: g * 0.6, type: "highpass", f0: 8000, f1: 7000, a: 0.002 }); };
      const chime = (T, m, g) => { tone(T, hz(m), { a: 0.002, d: 1.4, gain: g }); tone(T, hz(m) * 3.01, { a: 0.001, d: 0.3, gain: g * 0.12 }); };
      const modeAt = t => { let m = "intro"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      const CHIMES = [81, 86, 78, 83, 74, 81, 85, 78];   // D6 at most, kept soft
      const zheng = (T, m, g) => { tone(T, hz(m) * 1.015, { type: "triangle", a: 0.002, d: 0.9, gain: g, to: hz(m), glide: 0.06 }); tone(T, hz(m) * 2, { a: 0.001, d: 0.15, gain: g * 0.2 }); };
      const kompang = (T, g) => { noise(T, 0.05, { gain: g, f0: 750, f1: 600, q: 2.2, a: 0.002 }); tone(T, 260, { to: 210, glide: 0.05, d: 0.07, gain: g * 0.35 }); };
      const tabla = (T, g, low) => low
        ? tone(T, 92, { to: 128, glide: 0.16, d: 0.3, gain: g })                                                // bayan: low drum that bends up
        : (tone(T, hz(74), { a: 0.001, d: 0.22, gain: g * 0.55 }), noise(T, 0.03, { gain: g * 0.2, f0: 3000, f1: 2500, q: 2, a: 0.001 }));   // dayan "na", tuned to D
      const ANSWER = { 3: [[2.5, 81], [3, 78], [3.5, 76]], 7: [[0.5, 81], [1, 78], [1.5, 76]] };   // guzheng replies where the violin holds
      let k = 0, prev = null;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 8], mode = modeAt(t), b = x => t + x * beat;
        const night = mode === "night" || mode === "break";
        if (prev !== null && mode !== prev && mode !== "break") add(t, T => tamb(T, 0.05, true));
        prev = mode;
        // strummed guitar: branyo rhythm (down on 1, up-down on 2-and-3, up on 4)
        [[0, 0.06, false], [1, 0.035, true], [1.5, 0.045, false], [2.5, 0.035, true], [3, 0.045, false]]
          .forEach(([x, g, up]) => add(b(x), T => strum(T, ch.strum, night ? g * 0.75 : g, up)));
        // tambourine 8ths with offbeat accents
        for (let i = 0; i < 8; i++) add(b(i / 2), T => tamb(T, (i % 2 ? 0.03 : 0.014) * (night ? 0.6 : 1)));
        if (night) for (let i = 0; i < 2; i++) add(b(i * 2 + 0.5), T => chime(T, CHIMES[(k * 2 + i) % 8], 0.022));
        if (mode === "intro") continue;
        // bass: root and fifth
        [[0, 0, 1.4, 0.17], [2, 7, 0.9, 0.13], [3, 12, 0.4, 0.09], [3.5, 7, 0.4, 0.09]].forEach(([x, iv, d, g]) => add(b(x), T => bass(T, ch.bass + iv, beat * d, g)));
        if (mode === "break") continue;
        // rebana: dum . tak . dum dum tak .
        [[0, "d"], [1, "t"], [2, "d"], [2.5, "d"], [3, "t"]].forEach(([x, s]) => add(b(x), T => s === "d" ? dum(T, night ? 0.32 : 0.42) : tak(T, night ? 0.05 : 0.07)));
        if (sg) {
          [0.75, 1.75, 3.5].forEach(x => add(b(x), T => kompang(T, night ? 0.05 : 0.075)));
          if (k % 4 === 3) [[3, 1], [3.25, 0], [3.5, 0], [3.75, 1]].forEach(([x, lo]) => add(b(x), T => tabla(T, night ? 0.12 : 0.16, lo)));
          if ((mode === "melody" || mode === "night") && ANSWER[k % 8]) ANSWER[k % 8].forEach(([x, m]) => add(b(x), T => zheng(T, m, night ? 0.04 : 0.05)));
        }
        // violin tune
        if (mode === "melody" || mode === "night")
          TUNE[k % 8].forEach(([x, m, d]) => add(b(x), T => bow(T, hz(m), { gain: night ? 0.034 : 0.042, d: beat * d * 0.92, a: Math.min(0.05, beat * d * 0.3) })));
      }
      return out;
    },
    /* City-pop groove for Singapore nights (default 116 bpm, D major: Gmaj7 – F#m7 – Em7 – A7sus4/A7, the
       classic IV–iii–ii–V). Electric-piano chords, a syncopated octave bass, claps and a catchy synth hook,
       with soft gamelan-style bell (bonang) phrases at section changes. sections: [{ from, mode }]; modes:
       "intro" (keys + pad + shaker), "groove" (+ drums and bass), "melody" (+ the hook; two 4-bar phrases that
       alternate), "night" (lighter drums, the hook on a soft bell, sparkles) and "break" (keys, bass, shaker). */
    citypop(from, to, sections = [], { bpm = 116 } = {}) {
      const out = [], beat = 60 / bpm, bar = beat * 4;
      const add = (t, fn) => { if (t < to - 0.05 && t >= from - 0.01) out.push({ t, fn: T => music(() => fn(T)) }); };
      const CH = [
        { keys: [59, 62, 66, 69], root: 43, pad: [55, 59, 62, 66] },                         // Gmaj7
        { keys: [57, 61, 64, 69], root: 42, pad: [54, 57, 61, 64] },                         // F#m7
        { keys: [55, 59, 62, 66], root: 40, pad: [52, 55, 59, 62] },                         // Em7 (add9)
        { keys: [57, 62, 64, 67], root: 45, pad: [57, 61, 64, 67], turn: [57, 61, 64, 67] }, // A7sus4 → A7
      ];
      const HOOK = [   // [beat, midi, length in beats] — D5–B5, warm and singable
        [[0, 78, 0.5], [0.5, 81, 0.5], [1, 83, 1], [2.5, 81, 0.5], [3, 78, 1]],
        [[0, 76, 0.5], [0.5, 78, 0.5], [1, 81, 1.5], [3, 73, 1]],
        [[0, 74, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 78, 0.5], [2.5, 76, 0.5], [3, 74, 1]],
        [[0, 76, 1.5], [1.5, 73, 0.5], [2, 69, 2]],
        [[0, 83, 0.5], [0.5, 81, 0.5], [1, 78, 1], [2, 81, 0.5], [2.5, 83, 1.5]],
        [[0, 81, 1], [1, 78, 0.5], [1.5, 76, 0.5], [2, 78, 2]],
        [[0, 79, 0.5], [0.5, 78, 0.5], [1, 76, 1], [2, 74, 0.5], [2.5, 76, 1.5]],
        [[0, 78, 1.5], [1.5, 76, 0.5], [2, 73, 1], [3, 74, 1]],
      ];
      const ep = (T, notes, g, len) => notes.forEach((m, i) => {          // electric piano: soft tine with a bell edge
        tone(T + i * 0.006, hz(m), { a: 0.006, d: len, gain: g });
        tone(T + i * 0.006, hz(m) * 2, { a: 0.003, d: len * 0.35, gain: g * 0.3 });
        tone(T + i * 0.006, hz(m) * 4.02, { a: 0.001, d: 0.09, gain: g * 0.06 });
      });
      const lead = (T, m, g, len) => {                                     // round synth lead with a tiny slide in
        const d = Math.max(0.2, len * 0.88);
        tone(T, hz(m) * 0.985, { type: "triangle", a: 0.008, d, gain: g, to: hz(m), glide: 0.04 });
        tone(T, hz(m) * 2, { a: 0.005, d: d * 0.4, gain: g * 0.16 });
      };
      const bellNote = (T, m, g, len) => { tone(T, hz(m), { a: 0.002, d: len + 0.7, gain: g }); tone(T, hz(m) * 2.76, { a: 0.001, d: 0.25, gain: g * 0.18 }); };
      const bonang = (T, m, g) => { tone(T, hz(m), { a: 0.002, d: 0.9, gain: g }); tone(T, hz(m) * 2.02, { a: 0.001, d: 0.35, gain: g * 0.3 }); tone(T, hz(m) * 0.5, { a: 0.004, d: 0.5, gain: g * 0.25 }); };
      const clap = (T, g) => [0, 0.011, 0.022].forEach((d, i) => noise(T + d, i === 2 ? 0.16 : 0.03, { gain: g, f0: 1500, f1: 1100, q: 1.4, a: 0.002 }));
      const rim = (T, g) => { noise(T, 0.04, { gain: g, f0: 2200, f1: 1800, q: 3, a: 0.001 }); tone(T, 420, { d: 0.04, gain: g * 0.4 }); };
      const shaker = (T, g) => noise(T, 0.06, { gain: g, type: "highpass", f0: 6000, f1: 5000, a: 0.02 });
      const openHat = (T, g) => noise(T, 0.25, { gain: g, type: "highpass", f0: 7500, f1: 7500, a: 0.004 });
      const crash = T => noise(T, 1.3, { gain: 0.024, type: "highpass", f0: 3800, f1: 2400, a: 0.006 });
      const sparkle = (T, m, g) => tone(T, hz(m), { a: 0.002, d: 0.5, gain: g });
      const modeAt = t => { let m = "intro"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      const BONANG = [74, 78, 81, 78, 76, 74];
      let k = 0, prev = null, ph = 0;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 4], mode = modeAt(t), len = Math.min(bar, to - t), b = x => t + x * beat;
        const night = mode === "night", soft = mode === "intro" || mode === "break";
        if (mode !== prev) {
          if (prev !== null && !soft) add(t, crash);
          BONANG.forEach((m, i) => add(b(i * 0.5), T => bonang(T, m, night ? 0.03 : 0.036)));   // gamelan-style phrase
          if (mode === "melody" || mode === "night") ph = 0;
        }
        prev = mode;
        add(t, T => pad(T, Math.max(0.3, len - 0.1), ch.pad, { gain: soft || night ? 0.016 : 0.011, lp0: 700, lp1: 1400, a: 0.3, r: 0.5 }));
        // keys: syncopated stabs (on 1, the and of 2, and 4), turnaround to A7 on the 4th bar
        [[0, 0.03, 1.2], [1.5, 0.022, 0.9], [3, 0.024, 0.8]].forEach(([x, g, d]) =>
          add(b(x), T => ep(T, x === 3 && ch.turn ? ch.turn : ch.keys, soft ? g * 0.8 : g, beat * d)));
        for (let i = 0; i < 8; i++) add(b(i / 2 + 0.25), T => shaker(T, (i % 2 ? 0.016 : 0.01) * (night ? 0.8 : 1)));
        if (mode === "intro") continue;
        // bass: syncopated octaves
        [[0, 0, 0.7, 0.17], [0.75, 12, 0.25, 0.1], [1.5, 0, 0.45, 0.13], [2, 0, 0.7, 0.15], [2.75, 12, 0.25, 0.1], [3.5, 7, 0.45, 0.12]]
          .forEach(([x, iv, d, g]) => add(b(x), T => bass(T, ch.root + iv, beat * d, night || mode === "break" ? g * 0.8 : g)));
        if (mode === "break") continue;
        // drums
        [0, 2].forEach(x => add(b(x), T => kick(T, night ? 0.36 : 0.46)));
        add(b(2.5), T => kick(T, night ? 0.22 : 0.28));
        [1, 3].forEach(x => add(b(x), T => night ? rim(T, 0.06) : clap(T, 0.08)));
        for (let i = 0; i < 4; i++) add(b(i + 0.5), T => openHat(T, night ? 0.014 : 0.02));
        // hook (melody: synth lead; night: soft bell) with sparkles at night
        if (mode === "melody" || mode === "night") {
          HOOK[ph % 8].forEach(([x, m, d]) => add(b(x), T => night ? bellNote(T, m, 0.05, beat * d) : lead(T, m, 0.065, beat * d)));
          if (night) [0.25, 1.75, 2.75].forEach((x, i) => add(b(x), T => sparkle(T, [86, 81, 83][(k + i) % 3], 0.012)));
          ph++;
        }
      }
      return out;
    },
    /* Calm Singapore lo-fi (default 84 bpm, D major: Gmaj7 – F#m7 – Em7 – A7sus4/A7) for quiet places such
       as a library. Soft piano and a warm pad over a lazy lo-fi beat with light vinyl crackle, a guzheng
       melody with tremolo on long notes (Chinese), gamelan bonang bells (Malay/Javanese) and light kompang
       taps (Malay). sections: [{ from, mode }] in time order. Modes: "intro" (pad, rolled piano, crackle),
       "groove" (+ bass, beat, kompang, bonang answers), "melody" (+ the guzheng tune on alternate 4-bar
       phrases, bonang phrases in between), "quiet" (no drums: piano, pad, shaker, a few guzheng notes)
       and "break" (piano, bass, soft hats). A bonang phrase marks every change of mode. */
    sglofi(from, to, sections = [], { bpm = 84 } = {}) {
      const out = [], beat = 60 / bpm, bar = beat * 4;
      const add = (t, fn) => { if (t < to - 0.05 && t >= from - 0.01) out.push({ t, fn: T => music(() => fn(T)) }); };
      const CH = [
        { keys: [55, 59, 62, 66], root: 43, pad: [43, 50, 59, 66] },   // Gmaj7
        { keys: [54, 57, 61, 64], root: 42, pad: [42, 49, 57, 64] },   // F#m7
        { keys: [55, 59, 62, 64], root: 40, pad: [40, 47, 55, 62] },   // Em7
        { keys: [57, 62, 64, 67], root: 45, pad: [45, 52, 57, 64], turn: [57, 61, 64, 67] },   // A7sus4 → A7
      ];
      const ZHENG = [   // two 4-bar guzheng phrases, [beat, midi, length in beats], D major pentatonic (D E F# A B)
        [[[0, 78, 1], [1, 81, 0.5], [1.5, 83, 0.5], [2, 81, 2]],
         [[0, 76, 0.5], [0.5, 78, 0.5], [1, 81, 1], [2, 78, 2]],
         [[0, 83, 1], [1, 81, 0.5], [1.5, 78, 0.5], [2, 76, 1], [3, 74, 1]],
         [[0, 76, 1.5], [1.5, 78, 0.5], [2, 76, 2]]],
        [[[0, 74, 0.5], [0.5, 76, 0.5], [1, 78, 1], [2, 83, 1], [3, 81, 1]],
         [[0, 78, 2], [2, 76, 0.5], [2.5, 74, 0.5], [3, 71, 1]],
         [[0, 76, 1], [1, 78, 1], [2, 81, 1.5], [3.5, 78, 0.5]],
         [[0, 76, 1], [1, 74, 3]]],
      ];
      const piano = (T, notes, g, len, roll = 0) => notes.forEach((m, i) => {   // soft felt piano, optionally rolled
        const s = T + i * roll;
        tone(s, hz(m), { a: 0.004, d: len, gain: g });
        tone(s, hz(m) * 2.003, { a: 0.002, d: len * 0.25, gain: g * 0.3 });
        tone(s, hz(m) * 3, { a: 0.001, d: 0.08, gain: g * 0.07 });
      });
      const zheng = (T, m, g, len) => {                                       // pluck with a small slide in
        tone(T, hz(m) * 1.015, { type: "triangle", a: 0.002, d: 0.9, gain: g, to: hz(m), glide: 0.06 });
        tone(T, hz(m) * 2, { a: 0.001, d: 0.15, gain: g * 0.2 });
        if (len > beat * 1.5) for (let r = 0.3; r < len - 0.12; r += 0.075)   // tremolo on long notes
          tone(T + r, hz(m), { type: "triangle", a: 0.002, d: 0.12, gain: g * 0.32 * (1 - r / len) });
      };
      const bonang = (T, m, g) => { tone(T, hz(m), { a: 0.002, d: 0.9, gain: g }); tone(T, hz(m) * 2.02, { a: 0.001, d: 0.35, gain: g * 0.3 }); tone(T, hz(m) * 0.5, { a: 0.004, d: 0.5, gain: g * 0.25 }); };
      const kompang = (T, g) => { noise(T, 0.05, { gain: g, f0: 750, f1: 600, q: 2.2, a: 0.002 }); tone(T, 260, { to: 210, glide: 0.05, d: 0.07, gain: g * 0.35 }); };
      const snare = (T, g) => { noise(T, 0.14, { gain: g, f0: 1700, f1: 1100, q: 0.9, a: 0.003 }); tone(T, 190, { to: 150, glide: 0.08, d: 0.07, gain: g * 0.45 }); };
      const shaker = (T, g) => noise(T, 0.06, { gain: g, type: "highpass", f0: 6000, f1: 5000, a: 0.02 });
      const crackle = (t, k) => { for (let i = 0; i < 5; i++) {               // fixed "random" vinyl pops
        const r = Math.abs(Math.sin(k * 12.9898 + i * 78.233) * 43758.5453) % 1;
        add(t + r * bar, T => noise(T, 0.012, { gain: 0.005 + 0.009 * ((r * 7) % 1), type: "highpass", f0: 2600, f1: 2600, q: 0.7, a: 0.001 }));
      } };
      const modeAt = t => { let m = "intro"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      const BONANG = [74, 78, 81, 78, 76, 74];
      const ANSWER = [[2, 81], [2.5, 78], [3, 76], [3.5, 74]];
      let k = 0, prev = null, ph = 0;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 4], mode = modeAt(t), len = Math.min(bar, to - t), b = x => t + x * beat;
        const quiet = mode === "quiet", soft = quiet || mode === "intro" || mode === "break";
        if (mode !== prev) { BONANG.forEach((m, i) => add(b(i * 0.5), T => bonang(T, m, quiet ? 0.022 : 0.03))); ph = 0; }
        prev = mode;
        crackle(t, k);
        add(t, T => pad(T, Math.max(0.3, len - 0.1), ch.pad, { gain: soft ? 0.015 : 0.011, lp0: 600, lp1: 1200, a: 0.4, r: 0.6 }));
        // piano: a rolled chord on 1 and a softer answer on the and of 3 (turnaround to A7 on the 4th bar)
        add(b(0), T => piano(T, ch.keys, soft ? 0.022 : 0.026, beat * 2.4, 0.03));
        if (mode !== "intro") add(b(2.5), T => piano(T, ch.turn && len > beat * 3 ? ch.turn : ch.keys.slice(1), quiet ? 0.012 : 0.016, beat * 1.3, 0.015));
        if (mode === "intro") { for (let i = 0; i < 4; i++) add(b(i + 0.66), T => hat(T, 0.007)); continue; }
        if (quiet) {   // library-quiet: no drums, a long bass note and a few guzheng notes
          add(b(0), T => bass(T, ch.root, beat * 2.6, 0.09));
          for (let i = 0; i < 4; i++) add(b(i + 0.5), T => shaker(T, 0.008));
          if (k % 2 === 1) [[1, 81, 1], [2, 78, 2]].forEach(([x, m, d]) => add(b(x), T => zheng(T, m, 0.04, beat * d)));
          continue;
        }
        // bass: round and unhurried
        [[0, 0, 1.4, 0.15], [1.66, 7, 0.4, 0.08], [2, 0, 1, 0.12], [3.66, 12, 0.3, 0.07]]
          .forEach(([x, iv, d, g]) => add(b(x), T => bass(T, ch.root + iv, beat * d, mode === "break" ? g * 0.8 : g)));
        // swung hats
        for (let i = 0; i < 4; i++) { add(b(i), T => hat(T, 0.009)); add(b(i + 0.66), T => hat(T, mode === "break" ? 0.008 : 0.014)); }
        if (mode === "break") continue;
        // lazy beat: kick on 1 and late on 3, soft snare on 2 and 4, kompang taps on the offbeats
        add(b(0), T => kick(T, 0.32)); add(b(2.66), T => kick(T, 0.22));
        [1, 3].forEach(x => add(b(x), T => snare(T, 0.075)));
        [1.66, 3.66].forEach(x => add(b(x), T => kompang(T, 0.022)));
        if (k % 4 === 3) add(b(3.33), T => kompang(T, 0.016));
        // guzheng tune (melody, alternate phrases) or bonang answers
        const phrase = Math.floor(ph / 4);
        if (mode === "melody" && phrase % 2 === 0)
          ZHENG[(phrase / 2) % 2][ph % 4].forEach(([x, m, d]) => add(b(x), T => zheng(T, m, 0.055, beat * d)));
        else if (k % 2 === 1) ANSWER.forEach(([x, m]) => add(b(x), T => bonang(T, m, 0.022)));
        ph++;
      }
      return out;
    },
    /* Sunny Sydney surf-pop (default 112 bpm, D major, D – A – Bm – G): ukulele-style strums, a shaker,
       hand claps, a warm bass and a whistled melody. A soft ocean-wave swell marks each section change.
       sections: [{ from, mode }] in time order; modes: "intro" (strums + pad), "lift" (+ kick, claps, shaker),
       "groove" (+ bass), "melody" (groove + the whistle on alternate 4-bar phrases) or "break" (soft strums and bass). */
    harbour(from, to, sections = [], { bpm = 112 } = {}) {
      const out = [], beat = 60 / bpm, bar = beat * 4;
      const add = (t, fn) => { if (t < to - 0.05 && t >= from - 0.01) out.push({ t, fn: T => music(() => fn(T)) }); };
      const CH = [
        { pad: [50, 57, 62, 66], bass: 38, uke: [62, 66, 69, 74] },   // D
        { pad: [45, 52, 57, 61], bass: 45, uke: [61, 64, 69, 73] },   // A
        { pad: [47, 54, 59, 62], bass: 47, uke: [62, 66, 71, 74] },   // Bm
        { pad: [43, 50, 55, 59], bass: 43, uke: [62, 67, 71, 74] },   // G
      ];
      const HOOK = [   // [beat, midi, length in beats]
        [[0, 78, 0.5], [0.5, 81, 0.5], [1, 83, 1], [2.5, 81, 0.5], [3, 78, 1]],
        [[0, 76, 1], [1, 73, 0.5], [1.5, 76, 0.5], [2, 81, 2]],
        [[0, 83, 0.5], [0.5, 81, 0.5], [1, 78, 1], [2, 74, 0.5], [2.5, 76, 0.5], [3, 78, 1]],
        [[0, 79, 1], [1, 78, 0.5], [1.5, 76, 0.5], [2, 74, 2]],
      ];
      const strum = (T, notes, g, up) => (up ? [...notes].reverse() : notes).forEach((m, i) => {
        tone(T + i * 0.012, hz(m), { type: "triangle", a: 0.002, d: 0.3, gain: g });
        tone(T + i * 0.012, hz(m) * 2, { a: 0.001, d: 0.08, gain: g * 0.25 });
      });
      const whistle = (T, m, g, len) => {
        if (!bus) return;
        const f = hz(m), o = A.createOscillator(), gn = A.createGain(), lfo = A.createOscillator(), lg = A.createGain();
        o.type = "sine"; o.frequency.setValueAtTime(f * 0.97, T); o.frequency.exponentialRampToValueAtTime(f, T + 0.05);
        lfo.frequency.value = 5.8; lg.gain.setValueAtTime(0, T); lg.gain.linearRampToValueAtTime(f * 0.012, T + Math.min(0.3, len));
        lfo.connect(lg).connect(o.frequency);
        gn.gain.setValueAtTime(0.0001, T); gn.gain.linearRampToValueAtTime(g, T + 0.03);
        gn.gain.setValueAtTime(g * 0.9, T + Math.max(0.04, len - 0.06)); gn.gain.linearRampToValueAtTime(0.0001, T + len + 0.08);
        o.connect(gn).connect(route || bus);
        o.start(T); lfo.start(T); o.stop(T + len + 0.12); lfo.stop(T + len + 0.12);
        noise(T, Math.min(len, 0.25), { gain: g * 0.08, f0: f * 2, f1: f * 2, q: 4, a: 0.02 });   // a little breath
      };
      const shaker = (T, g) => noise(T, 0.06, { gain: g, type: "highpass", f0: 6000, f1: 6000, a: 0.02 });
      const clap = (T, g) => [0, 0.01, 0.022].forEach(x => noise(T + x, 0.08, { gain: g, f0: 1400, f1: 1100, q: 1.4, a: 0.002 }));
      const swell = (T, len) => noise(T, len, { gain: 0.035, type: "lowpass", f0: 250, f1: 1200, q: 0.5, a: len * 0.55 });
      const modeAt = t => { let m = "groove"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      let k = 0, prev = null;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 4], mode = modeAt(t), len = Math.min(bar, to - t);
        const b = x => t + x * beat, soft = mode === "intro" || mode === "break";
        if (mode !== prev) add(t, T => swell(T, bar * 1.6));
        prev = mode;
        add(t, T => pad(T, Math.max(0.3, len - 0.1), ch.pad, { gain: soft ? 0.018 : 0.011, lp0: 800, lp1: 1800, a: 0.4, r: 0.5 }));
        // island strum: down, down-up, up, down-up
        const hookBar = mode === "melody" && Math.floor(k / 4) % 2 === 1, sg = (hookBar ? 0.75 : 1) * (soft ? 0.8 : 1);
        [[0, 0], [1, 0], [1.5, 1], [2.5, 1], [3, 0], [3.5, 1]].forEach(([x, up]) => add(b(x), T => strum(T, ch.uke, (up ? 0.016 : 0.026) * sg, up)));
        if (mode === "break") { [[0, 1.6, 0.13], [2, 1.6, 0.11]].forEach(([x, d, g]) => add(b(x), T => bass(T, ch.bass, beat * d, g))); continue; }
        if (mode === "intro") continue;
        // drums: soft kick on 1 and 3, claps on 2 and 4, a 16th-note shaker
        [0, 2].forEach(x => add(b(x), T => kick(T, 0.36)));
        add(b(3.5), T => kick(T, 0.18));
        [1, 3].forEach(x => add(b(x), T => clap(T, 0.05)));
        for (let i = 0; i < 16; i++) add(b(i / 4), T => shaker(T, i % 2 ? 0.014 : (i % 4 === 2 ? 0.024 : 0.018)));
        if (mode === "lift") continue;
        // bouncy bass
        [[0, 1.2, 0.17, 0], [1.5, 0.4, 0.1, 0], [2, 0.9, 0.15, 0], [3, 0.4, 0.11, 12], [3.5, 0.4, 0.1, 0]].forEach(([x, d, g, o]) => add(b(x), T => bass(T, ch.bass + o, beat * d, g)));
        if (hookBar) HOOK[k % 4].forEach(([x, m, d]) => add(b(x), T => whistle(T, m, 0.05, beat * d)));
      }
      return out;
    },
    /* Bright London Britpop (default 120 bpm, D major, D – G – Bm – A): a jangly guitar picking eighth notes,
       piano on the off-beats, tambourine, kick and snare, a walking bass and a whistled/organ-like hook.
       The old Westminster chime (public domain, 1793), played on soft bells, marks each new section.
       sections: [{ from, mode }] in time order; modes: "intro" (chime, guitar, pad), "lift" (+ kick,
       tambourine), "groove" (+ snare, bass, piano), "melody" (groove + the hook on alternate 4-bar phrases)
       or "break" (guitar, pad, bass, soft tambourine). */
    london(from, to, sections = [], { bpm = 120 } = {}) {
      const out = [], beat = 60 / bpm, bar = beat * 4;
      const add = (t, fn) => { if (t < to - 0.05 && t >= from - 0.01) out.push({ t, fn: T => music(() => fn(T)) }); };
      const CH = [
        { pad: [50, 57, 62, 66], bass: 38, gtr: [62, 66, 69, 74, 69, 66, 74, 78], keys: [62, 66, 69] },   // D
        { pad: [43, 50, 55, 59], bass: 43, gtr: [62, 67, 71, 74, 71, 67, 74, 79], keys: [59, 62, 67] },   // G
        { pad: [47, 54, 59, 62], bass: 47, gtr: [62, 66, 71, 74, 71, 66, 74, 78], keys: [59, 62, 66] },   // Bm
        { pad: [45, 52, 57, 61], bass: 45, gtr: [61, 64, 69, 73, 69, 64, 73, 76], keys: [57, 61, 64] },   // A
      ];
      const HOOK = [   // [beat, midi, length in beats]
        [[0, 78, 1], [1, 81, 0.5], [1.5, 78, 0.5], [2, 76, 1], [3, 74, 1]],
        [[0, 79, 1], [1, 78, 0.5], [1.5, 76, 0.5], [2, 74, 2]],
        [[0, 78, 0.5], [0.5, 79, 0.5], [1, 81, 1], [2, 83, 1], [3, 81, 1]],
        [[0, 81, 1], [1, 79, 0.5], [1.5, 78, 0.5], [2, 76, 2]],
      ];
      const CHIME = [[78, 76, 74, 69], [74, 78, 76, 69]];   // the Westminster quarters, in D
      const jangle = (T, m, g) => {                         // bright, chiming guitar note (a 12-string feel)
        tone(T, hz(m), { type: "triangle", a: 0.002, d: 0.35, gain: g });
        tone(T + 0.004, hz(m + 12) * 1.003, { a: 0.001, d: 0.18, gain: g * 0.35 });
      };
      const keysHit = (T, notes, g) => notes.forEach((m, i) => { tone(T + i * 0.004, hz(m), { a: 0.004, d: 0.28, gain: g }); tone(T + i * 0.004, hz(m) * 2, { a: 0.002, d: 0.1, gain: g * 0.25 }); });
      const bell = (T, m, g) => { tone(T, hz(m), { a: 0.002, d: 1.6, gain: g }); tone(T, hz(m) * 2.4, { a: 0.001, d: 0.5, gain: g * 0.22 }); tone(T, hz(m) * 0.5, { a: 0.003, d: 1.2, gain: g * 0.3 }); };
      const lead = (T, m, g, len) => {
        const d = Math.max(0.2, len * 0.9);
        tone(T, hz(m) * 0.99, { type: "triangle", a: 0.01, d, gain: g, to: hz(m), glide: 0.03 });
        tone(T, hz(m) * 2, { a: 0.006, d: d * 0.5, gain: g * 0.18 });
      };
      const tamb = (T, g) => { noise(T, 0.09, { gain: g, type: "highpass", f0: 7000, f1: 6000, a: 0.003 }); noise(T + 0.012, 0.05, { gain: g * 0.6, type: "highpass", f0: 9000, f1: 8000, a: 0.002 }); };
      const snare = (T, g) => { noise(T, 0.16, { gain: g, f0: 1800, f1: 1100, q: 0.9, a: 0.003 }); tone(T, 200, { to: 150, glide: 0.08, d: 0.08, gain: g * 0.5 }); };
      const modeAt = t => { let m = "groove"; sections.forEach(sc => { if (t >= sc.from - 0.01) m = sc.mode; }); return m; };
      let k = 0, prev = null, ci = 0;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = CH[k % 4], mode = modeAt(t), len = Math.min(bar, to - t);
        const b = x => t + x * beat, soft = mode === "intro" || mode === "break";
        if (mode !== prev) { CHIME[ci++ % 2].forEach((m, i) => add(b(i), T => bell(T, m, 0.04))); }
        prev = mode;
        add(t, T => pad(T, Math.max(0.3, len - 0.1), ch.pad, { gain: soft ? 0.017 : 0.01, lp0: 800, lp1: 1700, a: 0.35, r: 0.5 }));
        const hookBar = mode === "melody" && Math.floor(k / 4) % 2 === 1;
        for (let i = 0; i < 8; i++) add(b(i / 2), T => jangle(T, ch.gtr[i], (i % 2 ? 0.016 : 0.022) * (hookBar ? 0.75 : 1) * (soft ? 0.85 : 1)));
        if (mode === "break") {
          [[0, 1.8, 0.13], [2, 1.8, 0.11]].forEach(([x, d, g]) => add(b(x), T => bass(T, ch.bass, beat * d, g)));
          [1, 3].forEach(x => add(b(x), T => tamb(T, 0.012)));
          continue;
        }
        if (mode === "intro") continue;
        [0, 2].forEach(x => add(b(x), T => kick(T, 0.4)));
        add(b(2.5), T => kick(T, 0.2));
        for (let i = 0; i < 8; i++) add(b(i / 2), T => tamb(T, i % 2 ? 0.01 : 0.016));
        if (mode === "lift") continue;
        [1, 3].forEach(x => add(b(x), T => snare(T, 0.06)));
        [0.5, 1.5, 2.5, 3.5].forEach(x => add(b(x), T => keysHit(T, ch.keys, 0.014)));
        // walking bass: root, fifth, octave, approach note
        [[0, 0, 0.9, 0.17], [1, 7, 0.45, 0.12], [1.5, 12, 0.45, 0.1], [2, 0, 0.9, 0.15], [3, 7, 0.45, 0.11], [3.5, 10, 0.45, 0.09]]
          .forEach(([x, iv, d, g]) => add(b(x), T => bass(T, ch.bass + iv, beat * d, g)));
        if (hookBar) HOOK[k % 4].forEach(([x, m, d]) => add(b(x), T => lead(T, m, 0.06, beat * d)));
      }
      return out;
    },
    /* Light, upbeat background groove in D major (100 bpm) between two times. */
    bed(from, to) {
      const out = [], beat = 0.6, bar = beat * 4;
      const chords = [
        { pad: [50, 54, 57, 62], bass: 50, arp: [74, 78, 81, 78] },
        { pad: [50, 54, 59, 62], bass: 47, arp: [71, 74, 78, 74] },
        { pad: [50, 55, 59, 62], bass: 43, arp: [71, 74, 79, 74] },
        { pad: [49, 52, 57, 61], bass: 45, arp: [73, 76, 81, 76] },
      ];
      let k = 0;
      for (let t = from; t < to - 0.05; t += bar, k++) {
        const ch = chords[k % 4], len = Math.min(bar, to - t);
        out.push({ t, fn: T => music(() => pad(T, Math.max(0.2, len - 0.1), ch.pad, { gain: 0.016, lp0: 900, lp1: 1300, a: 0.25, r: 0.3 })) });
        out.push({ t, fn: T => music(() => bass(T, ch.bass, beat * 1.8, 0.13)) });
        if (t + beat * 2 < to) out.push({ t: t + beat * 2, fn: T => music(() => bass(T, ch.bass, beat * 1.8, 0.11)) });
        for (let b = 0; b < 4; b++) {
          const tb = t + b * beat;
          if (tb >= to) break;
          if (b % 2 === 0) out.push({ t: tb, fn: T => music(() => kick(T, 0.2)) });
          out.push({ t: tb + beat / 2, fn: T => music(() => hat(T, 0.016)) });
          out.push({ t: tb, fn: T => music(() => pluck(T, ch.arp[b], 0.02)) });
          out.push({ t: tb + beat / 2, fn: T => music(() => pluck(T, ch.arp[(b + 2) % 4], 0.013)) });
        }
      }
      return out;
    },
  };

  /* ---------- player ---------- */
  const CSS = `
  .yv{--navy:#071B3A;--red:#E50920;--ui:#0E1424;--line:#26304a;--txt:#DCE3EF;--muted:#8C98AE;
      display:flex;flex-direction:column;align-items:center;gap:14px;width:100%}
  .yv h1{margin:0;font:700 15px/1.4 Inter,"Segoe UI",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);text-align:center}
  .yv-stage{width:min(100%,1100px);display:flex;justify-content:center}
  .yv canvas{display:block;max-width:100%;max-height:68vh;border-radius:10px;box-shadow:0 20px 50px -20px rgba(0,0,0,.6);background:#fff}
  .yv-time{width:min(100%,1100px);display:flex;gap:12px;align-items:center;color:var(--muted);font:600 13px/1 Inter,system-ui,sans-serif}
  .yv-time input{flex:1;accent-color:var(--red)}
  .yv-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center}
  .yv button,.yv select{font:14px/1.4 Inter,"Segoe UI",system-ui,sans-serif;color:var(--txt);background:#18203a;border:1px solid var(--line);border-radius:8px;padding:8px 14px;cursor:pointer}
  .yv button:hover,.yv select:hover{border-color:#3b4a72}
  .yv button.primary{background:var(--red);border-color:var(--red);color:#fff;font-weight:700}
  .yv button.primary:hover{background:#B80619}
  .yv button:disabled,.yv select:disabled{opacity:.5;cursor:wait}
  .yv label{display:flex;gap:6px;align-items:center;color:var(--muted);font:14px Inter,system-ui,sans-serif}
  .yv-status{min-height:1.4em;color:var(--muted);text-align:center;font:14px Inter,system-ui,sans-serif}
  .yv-status a{color:#fff;font-weight:700}`;

  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function mount(opts) {
    const { el, title, label, fileBase = "york-lesson", scenes } = opts;
    if (opts.voice) VOICE = opts.voice;
    const style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style);
    el.innerHTML = `
      <div class="yv">
        <h1></h1>
        <div class="yv-stage"><canvas></canvas></div>
        <div class="yv-time"><input type="range" min="0" max="1000" value="0" aria-label="Timeline"><span class="yv-clock">0:00</span></div>
        <div class="yv-bar">
          <button type="button" data-a="play">▶ Play</button>
          <button type="button" data-a="restart">⟲ From start</button>
          <label>Format <select data-a="size">
            <option value="1920x1080">16:9 · 1920×1080 (YouTube)</option>
            <option value="1080x1920">9:16 · 1080×1920 (Reels, TikTok)</option>
          </select></label>
          <label><input type="checkbox" data-a="sound" checked> Sound</label>
          <button type="button" class="primary" data-a="record">● Record video</button>
        </div>
        <div class="yv-status">Space = play / pause. Drag the timeline to look at any moment.</div>
      </div>`;
    el.querySelector("h1").textContent = title || "York English lesson";
    const canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");
    const scrub = el.querySelector("input[type=range]"), clock = el.querySelector(".yv-clock");
    const playBtn = el.querySelector('[data-a="play"]'), restartBtn = el.querySelector('[data-a="restart"]');
    const sizeSel = el.querySelector('[data-a="size"]'), soundBox = el.querySelector('[data-a="sound"]');
    const recBtn = el.querySelector('[data-a="record"]'), statusEl = el.querySelector(".yv-status");

    const starts = []; let total = 0;
    scenes.forEach(s => { starts.push(total); total += s.dur; });
    const timeline = { starts, total, scenes };
    const cues = (opts.cues ? opts.cues(timeline, SFX) : []);
    scenes.forEach((s, k) => { if (k > 0 && s.wipe !== false) cues.push({ t: starts[k] - 0.34, fn: T => SFX.whoosh(T) }); });
    cues.sort((a, b) => a.t - b.t);

    let W = 1920, H = 1080, S = null;
    function setSize(v) {
      [W, H] = v.split("x").map(Number);
      canvas.width = W; canvas.height = H; canvas.style.aspectRatio = `${W} / ${H}`;
      const u = Math.min(W, H) / 1080;
      S = { ctx, W, H, u, portrait: H > W, T: 0, total };
    }

    function drawWatermark(T) {
      const { u, portrait } = S, ls = Math.min(H * 1.1 / 719, W * 0.85 / 636);
      ctx.save(); ctx.globalAlpha = 0.035;
      ctx.translate(W * (portrait ? 0.72 : 0.88) + Math.sin(T * 0.25) * 18 * u, H * (portrait ? 0.86 : 0.6));
      ctx.scale(ls, ls); ctx.translate(-1086, -380);
      ctx.fillStyle = BRAND.navy; ctx.fill(LION_WM, "evenodd"); ctx.restore();
    }
    function drawChrome(T) {
      const { u, portrait } = S, m = 52 * u, lw = portrait ? W * 0.28 : W * 0.115, lh = lw * LOGO_RATIO;
      drawLogo(ctx, 99, m, m * 0.75, lw);
      if (label) {
        ctx.save(); setFont(ctx, "sub", 22 * u, 800); spacing(ctx, 3 * u);
        ctx.fillStyle = BRAND.navy; ctx.globalAlpha = 0.65; ctx.textAlign = "right"; ctx.textBaseline = "middle";
        ctx.fillText(label, W - m, m * 0.75 + lh / 2); ctx.restore();
      }
      const bh = 8 * u;
      ctx.fillStyle = BRAND.grey; ctx.fillRect(0, H - bh, W, bh);
      ctx.fillStyle = BRAND.red; ctx.fillRect(0, H - bh, W * clamp(T / total), bh);
    }
    function drawWipe(p) {
      const sk = Math.min(H * 0.25, W * 0.15), span = W * 1.5 + sk * 2;
      const xl = -0.25 * W - sk + easeInOut(clamp(p * 1.7)) * span;
      const xt = -0.25 * W - sk + easeInOut(clamp(p * 1.7 - 0.7)) * span;
      const band = (a, b, color) => {
        if (b <= a) return;
        ctx.beginPath(); ctx.moveTo(a + sk, 0); ctx.lineTo(b + sk, 0); ctx.lineTo(b - sk, H); ctx.lineTo(a - sk, H); ctx.closePath();
        ctx.fillStyle = color; ctx.fill();
      };
      band(xt, xl, BRAND.navy);
      band(Math.max(xt, xl - W * 0.06), xl, BRAND.red);
      band(xt, Math.min(xl, xt + W * 0.025), BRAND.red);
    }

    let lastT = 0;
    function render(T) {
      lastT = T; S.T = T;
      let i = scenes.length - 1;
      while (i > 0 && T < starts[i]) i--;
      const sc = scenes[i];
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; spacing(ctx, 0);
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
      if (sc.chrome !== false) drawWatermark(T);
      ctx.save(); sc.draw(S, Math.min(T - starts[i], sc.dur), sc.dur); ctx.restore();
      ctx.globalAlpha = 1; spacing(ctx, 0); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; shadow(ctx, 1, false);
      if (sc.chrome !== false) drawChrome(T);
      for (let k = 1; k < scenes.length; k++) {
        if (scenes[k].wipe === false) continue;
        const B = starts[k];
        if (T > B - 0.35 && T < B + 0.35) drawWipe((T - (B - 0.35)) / 0.7);
      }
      clock.textContent = `${fmt(T)} / ${fmt(total)}`;
    }

    /* playback with a look-ahead audio scheduler */
    let raf = 0, t0 = 0, playId = 0, cueIdx = 0, audioStart = 0, onEnd = null;
    const playing = () => raf !== 0;
    async function play(from = 0, cb = null) {
      stop(); onEnd = cb;
      const id = ++playId;
      let lead = 0;
      if (soundBox.checked) {
        initAudio();
        if (A) {
          try { await Promise.race([A.resume(), new Promise(res => setTimeout(res, 600))]); } catch (e) { /* no sound */ }
          if (id !== playId) return;
          if (A.state === "running") {
            await ensureVoices();
            if (id !== playId) return;
            startBus(); lead = 80; audioStart = A.currentTime + lead / 1000 - from;
            // resume any voice clip that is already speaking at `from`
            cues.forEach(c => {
              const b = c.voice && voiceBufs && voiceBufs[c.voice];
              if (b && c.t < from - 0.01 && from < c.t + b.duration) playVoice(audioStart + from, c.voice, from - c.t);
            });
          }
        }
      }
      cueIdx = 0; while (cueIdx < cues.length && cues[cueIdx].t < from - 0.01) cueIdx++;
      t0 = performance.now() + lead - from * 1000;
      playBtn.textContent = "❚❚ Pause";
      const tick = now => {
        const T = Math.max(from, (now - t0) / 1000);
        if (bus) {
          while (cueIdx < cues.length && cues[cueIdx].t <= T + 0.5) {
            const c = cues[cueIdx++], at = audioStart + c.t;
            if (at >= A.currentTime - 0.02) c.fn(at);
          }
        }
        render(Math.min(T, total));
        scrub.value = Math.min(T, total) / total * 1000;
        if (T < total) { raf = requestAnimationFrame(tick); return; }
        raf = 0; playBtn.textContent = "▶ Play";
        if (onEnd) { const f = onEnd; onEnd = null; f(); }
      };
      raf = requestAnimationFrame(tick);
    }
    function stop() {
      playId++;
      if (raf) cancelAnimationFrame(raf);
      raf = 0; playBtn.textContent = "▶ Play";
      if (A) stopBus();
    }

    playBtn.onclick = () => { if (playing()) stop(); else play(lastT >= total - 0.05 ? 0 : lastT); };
    restartBtn.onclick = () => play(0);
    scrub.addEventListener("input", () => { stop(); render(scrub.value / 1000 * total); });
    sizeSel.onchange = () => { stop(); setSize(sizeSel.value); render(lastT); };
    soundBox.onchange = () => { if (!soundBox.checked && A) stopBus(); };
    document.addEventListener("keydown", e => {
      if (e.code === "Space" && !/INPUT|SELECT|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); playBtn.click(); }
    });

    /* recording (MediaRecorder, real time) */
    function pickMime(audio) {
      const list = audio
        ? ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"]
        : ["video/mp4;codecs=avc1.640028", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
      return list.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
    }
    recBtn.onclick = async () => {
      stop();
      let audio = false;
      if (soundBox.checked) {
        initAudio();
        if (A) { try { await A.resume(); } catch (e) { /* no sound */ } audio = A.state === "running"; if (audio) await ensureVoices(); }
      }
      const mime = pickMime(audio);
      if (!mime) { statusEl.textContent = "This browser can't record canvas video. Try Chrome."; return; }
      const ext = mime.startsWith("video/mp4") ? "mp4" : "webm";
      const tracks = [...canvas.captureStream(30).getVideoTracks()];
      if (audio) tracks.push(...recDest.stream.getAudioTracks());
      const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime, videoBitsPerSecond: 10_000_000, audioBitsPerSecond: 192_000 });
      const chunks = [];
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: mime.split(";")[0] });
        const url = URL.createObjectURL(blob), name = `${fileBase}-${W}x${H}.${ext}`;
        statusEl.innerHTML = `Done · <a href="${url}" download="${name}">Download ${name}</a> (${(blob.size / 1e6).toFixed(1)} MB${audio ? ", with sound" : ", no sound"})`;
        [recBtn, playBtn, restartBtn, sizeSel, scrub, soundBox].forEach(x => x.disabled = false);
      };
      [recBtn, playBtn, restartBtn, sizeSel, scrub, soundBox].forEach(x => x.disabled = true);
      statusEl.textContent = `Recording ${W}×${H} ${ext.toUpperCase()}${audio ? " with sound" : ""}… ${fmt(total)} long. Keep this tab visible.`;
      render(0); rec.start();
      setTimeout(() => play(0, () => setTimeout(() => rec.stop(), 60)), 30);
    };

    setSize(sizeSel.value);
    const fontsReady = Promise.race([
      Promise.all([`100px "Bebas Neue"`, `600 40px "Montserrat"`, `700 40px "Montserrat"`, `800 40px "Montserrat"`].map(f => document.fonts.load(f))),
      new Promise(res => setTimeout(res, 3000)),
    ]);
    fontsReady.then(() => {
      const qt = new URLSearchParams(location.search).get("t");
      render(qt !== null ? clamp(parseFloat(qt), 0, total) : 0);
    });
    return { render: T => { stop(); render(T); }, play, stop, timeline, setSize: v => { sizeSel.value = v; setSize(v); render(lastT); } };
  }

  window.YorkVideo = {
    mount, BRAND, FONT, SFX,
    h: { clamp, lerp, easeOut, easeInOut, easeBack, prog, roundRect, setFont, spacing, fitSize, slab, riseText, slabText,
         layoutRich, drawRich, shadow, drawLogo, LOGO_RATIO, LOGO_DONE },
  };
})();
