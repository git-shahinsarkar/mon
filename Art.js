import React from "react";
import Svg, {
  Path,
  Circle,
  G,
  Defs,
  LinearGradient,
  Stop,
  Rect,
} from "react-native-svg";
export function Hills() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 350 206"
      preserveAspectRatio="none"
    >
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop stopColor="#f6e8cb" />
          <Stop offset="1" stopColor="#ffdbb5" />
        </LinearGradient>
      </Defs>
      <Rect width="350" height="206" fill="url(#sky)" />
      <Circle cx="278" cy="75" r="41" fill="#fff3d3" />
      <Circle cx="278" cy="75" r="33" fill="#f9ac62" />
      <Path
        d="M201 60q7 -3 11 4q2 -8 11 -8 M226 37q6 -2 9 3q3 -6 8 -6 M303 23q6 0 9 4q3 -5 8 -5"
        stroke="#765840"
        strokeWidth="1.6"
        fill="none"
      />
      <Path
        d="M0 174 Q96 144 167 131 T299 93 Q329 73 350 76 V206H0"
        fill="#e8b486"
      />
      <Path
        d="M0 170 Q48 134 113 151 T244 129 Q289 106 350 128V206H0"
        fill="#a9b690"
      />
      <Path d="M0 175 Q52 143 137 171 T350 111V206H0" fill="#688f73" />
      <Path d="M0 162 Q64 155 145 186 Q217 213 350 150 V206H0" fill="#386858" />
      <Path
        d="M254 134Q213 143 245 151T234 177Q178 190 178 206H217Q206 193 251 179T252 149Q225 144 254 134"
        fill="#ffe5b6"
      />
      {[
        [318, 166, 1],
        [339, 151, 0.7],
        [294, 170, 0.52],
        [180, 175, 0.33],
        [17, 198, 0.4],
        [42, 197, 0.28],
      ].map(([x, y, z]) => (
        <G
          key={x}
          transform={"translate(" + x + " " + y + ") scale(" + z + ")"}
        >
          <Path
            d="M0 -81C-9 -81 -29 -8 0 -15C24 -11 10 -81 0 -81"
            fill="#235849"
          />
          <Path
            d="M0 0V-60M0 -32L-8 -43M0 -44L7 -53"
            stroke="#e8c68e"
            strokeWidth="1.6"
          />
        </G>
      ))}
      <Path d="M265 206Q315 166 350 176V206" fill="#204c43" />
    </Svg>
  );
}
export const tones = ["#e8a39b", "#f3bf91", "#f3d888", "#b2ce9b", "#76b99f"];
export function Face({ i }) {
  return (
    <Svg width={38} height={38} viewBox="0 0 40 40">
      <Circle cx="20" cy="20" r="19" fill={tones[i]} />
      {[14, 26].map((x) =>
        i === 4 ? (
          <Path
            key={x}
            d={"M" + (x - 3) + " 17q3 -5 6 0"}
            stroke="#303d36"
            strokeWidth="2"
            fill="none"
          />
        ) : (
          <Circle key={x} cx={x} cy={16} r={1.8} fill="#303d36" />
        ),
      )}
      <Path
        d={
          [
            "M13 29Q20 19 27 29",
            "M14 27Q20 22 26 27",
            "M14 25H26",
            "M13 24Q20 31 27 24",
            "M12 23Q20 35 28 23Z",
          ][i]
        }
        fill={i === 4 ? "#303d36" : "none"}
        stroke="#303d36"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}
