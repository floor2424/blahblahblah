import React from 'react';
import { EQUIPMENT_ITEMS } from '../data/questsAndItems';
import { PETS } from '../data/curriculums';
import type { AvatarConfig, EquipmentSlot, MonsterSpec } from '../types/game';

interface HeroAvatarProps {
  avatar: AvatarConfig;
  equipped: Record<EquipmentSlot, string | null>;
  size?: number;
  showPet?: boolean;
  casting?: boolean;
}

export const HeroAvatarSvg: React.FC<HeroAvatarProps> = ({
  avatar,
  equipped,
  size = 140,
  showPet = true,
  casting = false,
}) => {
  const hat = EQUIPMENT_ITEMS.find((i) => i.id === equipped.hat);
  const armor = EQUIPMENT_ITEMS.find((i) => i.id === equipped.armor);
  const weapon = EQUIPMENT_ITEMS.find((i) => i.id === equipped.weapon);
  const shield = EQUIPMENT_ITEMS.find((i) => i.id === equipped.shield);
  const pet = PETS[avatar.petId] || PETS['byte-owl'];

  const robePrimary = armor ? armor.visualColor : avatar.robeColor;
  const robeTrim = armor ? armor.secondaryColor : '#fbbf24';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      className="overflow-visible select-none drop-shadow-md"
      aria-label="Hero Avatar"
    >
      {/* Ground shadow */}
      <ellipse cx="78" cy="146" rx="38" ry="9" fill="rgba(15,23,42,0.28)" />

      {/* Cape */}
      <path
        d="M52 78 Q38 118 44 136 L112 136 Q118 118 104 78 Z"
        fill={robePrimary}
        opacity="0.82"
        stroke="#1e293b"
        strokeWidth="2.5"
      />

      {/* Legs / Boots */}
      <rect x="61" y="124" width="12" height="19" rx="5" fill="#451a03" stroke="#1e293b" strokeWidth="2.2" />
      <rect x="83" y="124" width="12" height="19" rx="5" fill="#451a03" stroke="#1e293b" strokeWidth="2.2" />

      {/* Robe / Armor Torso */}
      <path
        d="M54 76 L102 76 L110 128 L46 128 Z"
        fill={robePrimary}
        stroke="#1e293b"
        strokeWidth="2.8"
      />
      {/* Gold trim & belt */}
      <path d="M78 76 L78 128" stroke={robeTrim} strokeWidth="4" />
      <rect x="50" y="102" width="56" height="8" rx="3" fill="#451a03" stroke={robeTrim} strokeWidth="2" />
      <circle cx="78" cy="106" r="5" fill={robeTrim} stroke="#78350f" strokeWidth="1.5" />

      {/* Weapon in Right Hand (Viewer's Left) */}
      <g transform={casting ? 'rotate(-24 44 92)' : 'rotate(-6 44 92)'}>
        {weapon?.id === 'cpp-runeblade' ? (
          <>
            <rect x="24" y="42" width="9" height="48" rx="3" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="2.2" />
            <path d="M24 42 L28.5 29 L33 42 Z" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="2" />
            <rect x="17" y="88" width="23" height="6" rx="2" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
            <rect x="25.5" y="94" width="6" height="13" rx="2" fill="#78350f" />
          </>
        ) : (
          <>
            <rect
              x="26"
              y="40"
              width="7"
              height="68"
              rx="3.5"
              fill={weapon?.visualColor || '#92400e'}
              stroke="#1e293b"
              strokeWidth="2"
            />
            <circle
              cx="29.5"
              cy="37"
              r="9.5"
              fill={weapon?.secondaryColor || '#fcd34d'}
              stroke="#78350f"
              strokeWidth="2.2"
            />
            <circle cx="27" cy="34" r="3" fill="#ffffff" opacity="0.85" />
          </>
        )}
        {/* Hand */}
        <circle cx="42" cy="94" r="7.5" fill={avatar.skinTone} stroke="#1e293b" strokeWidth="2" />
      </g>

      {/* Shield / Buckler in Left Hand (Viewer's Right) */}
      <g>
        <circle cx="112" cy="95" r="7.5" fill={avatar.skinTone} stroke="#1e293b" strokeWidth="2" />
        {shield && (
          <g transform="translate(115, 96)">
            <path
              d="M-14 -18 L14 -18 L14 2 Q14 18 0 24 Q-14 18 -14 2 Z"
              fill={shield.visualColor}
              stroke={shield.secondaryColor}
              strokeWidth="3.2"
            />
            <circle cx="0" cy="-2" r="5.5" fill={shield.secondaryColor} />
          </g>
        )}
      </g>

      {/* Head */}
      <circle cx="78" cy="54" r="23" fill={avatar.skinTone} stroke="#1e293b" strokeWidth="2.8" />
      {/* Rosy Cheeks */}
      <ellipse cx="64" cy="59" rx="4.2" ry="2.5" fill="#fb7185" opacity="0.45" />
      <ellipse cx="92" cy="59" rx="4.2" ry="2.5" fill="#fb7185" opacity="0.45" />
      {/* Friendly Eyes & Smile */}
      <circle cx="69" cy="52" r="3.6" fill="#0f172a" />
      <circle cx="87" cy="52" r="3.6" fill="#0f172a" />
      <circle cx="70.2" cy="50.6" r="1.3" fill="#ffffff" />
      <circle cx="88.2" cy="50.6" r="1.3" fill="#ffffff" />
      <path d="M71 62 Q78 68 85 62" fill="none" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" />

      {/* Hair (visible when no full hood, or peeking under hats) */}
      {avatar.hairStyle === 'spiky' && (
        <path
          d="M54 49 L58 31 L68 38 L77 25 L86 37 L97 30 L102 49 Q89 39 78 39 Q66 39 54 49 Z"
          fill={avatar.hairColor}
          stroke="#1e293b"
          strokeWidth="2.2"
        />
      )}
      {avatar.hairStyle === 'braids' && (
        <>
          <path d="M55 48 Q78 26 101 48 Q89 38 78 38 Q67 38 55 48 Z" fill={avatar.hairColor} stroke="#1e293b" strokeWidth="2.2" />
          <rect x="51" y="48" width="8" height="28" rx="4" fill={avatar.hairColor} stroke="#1e293b" strokeWidth="2" />
          <rect x="97" y="48" width="8" height="28" rx="4" fill={avatar.hairColor} stroke="#1e293b" strokeWidth="2" />
        </>
      )}
      {avatar.hairStyle === 'mage-bob' && (
        <path
          d="M53 60 Q52 29 78 29 Q104 29 103 60 L97 56 Q96 40 78 40 Q60 40 59 56 Z"
          fill={avatar.hairColor}
          stroke="#1e293b"
          strokeWidth="2.2"
        />
      )}
      {avatar.hairStyle === 'crown-curls' && (
        <g fill={avatar.hairColor} stroke="#1e293b" strokeWidth="2">
          <circle cx="60" cy="39" r="8" />
          <circle cx="71" cy="33" r="8.5" />
          <circle cx="85" cy="33" r="8.5" />
          <circle cx="96" cy="39" r="8" />
        </g>
      )}

      {/* Equipped Hat / Crown */}
      {hat && (
        <g>
          {hat.id === 'crown-of-syntaxia' ? (
            <path
              d="M57 36 L61 17 L71 27 L78 13 L85 27 L95 17 L99 36 Z"
              fill="#facc15"
              stroke="#78350f"
              strokeWidth="2.4"
            />
          ) : hat.id === 'bakers-golden-crown' ? (
            <>
              <ellipse cx="78" cy="24" rx="22" ry="13" fill="#fffbeb" stroke="#d97706" strokeWidth="2.4" />
              <rect x="60" y="30" width="36" height="8" rx="3" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
            </>
          ) : (
            <>
              <ellipse cx="78" cy="36" rx="31" ry="7" fill={hat.visualColor} stroke="#1e293b" strokeWidth="2.3" />
              <path
                d="M57 35 L79 6 L99 35 Z"
                fill={hat.visualColor}
                stroke="#1e293b"
                strokeWidth="2.3"
              />
              <path d="M61 32 L95 32" stroke={hat.secondaryColor} strokeWidth="4" strokeLinecap="round" />
            </>
          )}
        </g>
      )}

      {/* Companion Pet Floating Cheerfully Beside Hero */}
      {showPet && (
        <g transform="translate(132, 42)" className="animate-float">
          <circle cx="0" cy="0" r="17" fill={pet.primaryColor} stroke="#fffbeb" strokeWidth="2.5" />
          <circle cx="-5" cy="-2" r="2.6" fill="#0f172a" />
          <circle cx="5" cy="-2" r="2.6" fill="#0f172a" />
          <circle cx="-4.2" cy="-3" r="1" fill="#ffffff" />
          <circle cx="5.8" cy="-3" r="1" fill="#ffffff" />
          <path d="M-4 5 Q0 8 4 5" fill="none" stroke="#fffbeb" strokeWidth="2" strokeLinecap="round" />
          {/* Little wings/ears */}
          <path d="M-16 -4 L-23 -12 L-13 -11 Z" fill={pet.accentColor} stroke="#1e293b" strokeWidth="1.5" />
          <path d="M16 -4 L23 -12 L13 -11 Z" fill={pet.accentColor} stroke="#1e293b" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
};

interface MonsterSvgProps {
  monster: MonsterSpec;
  size?: number;
  hurt?: boolean;
}

export const MonsterSvg: React.FC<MonsterSvgProps> = ({ monster, size = 155, hurt = false }) => {
  const c1 = monster.primaryColor;
  const c2 = monster.secondaryColor;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      className={`overflow-visible select-none drop-shadow-lg ${hurt ? 'animate-shake-hit' : 'animate-float'}`}
      aria-label={monster.name}
    >
      <ellipse cx="80" cy="144" rx="44" ry="10" fill="rgba(15,23,42,0.34)" />

      {monster.appearance === 'slime' && (
        <g>
          <path
            d="M32 126 Q28 62 80 58 Q132 62 128 126 Q104 136 80 136 Q56 136 32 126 Z"
            fill={c1}
            stroke="#14532d"
            strokeWidth="3.5"
          />
          <ellipse cx="62" cy="80" rx="12" ry="7" fill={c2} opacity="0.65" />
          <circle cx="64" cy="98" r="7" fill="#ffffff" />
          <circle cx="96" cy="98" r="7" fill="#ffffff" />
          <circle cx="64" cy="99" r="3.8" fill="#0f172a" />
          <circle cx="96" cy="99" r="3.8" fill="#0f172a" />
          <path d="M68 114 Q80 122 92 114" fill="none" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      )}

      {monster.appearance === 'bug-king' ? (
        <g>
          {/* Royal Glitch Cape & Carapace */}
          <path d="M32 72 L128 72 L138 136 L22 136 Z" fill="#7f1d1d" stroke="#f59e0b" strokeWidth="3" />
          <ellipse cx="80" cy="86" rx="38" ry="36" fill={c1} stroke="#1e293b" strokeWidth="3.5" />
          {/* Crown */}
          <path d="M50 54 L56 26 L70 42 L80 20 L90 42 L104 26 L110 54 Z" fill={c2} stroke="#78350f" strokeWidth="3" />
          {/* Glowing Eyes */}
          <polygon points="58,76 74,82 60,88" fill="#fef08a" />
          <polygon points="102,76 86,82 100,88" fill="#fef08a" />
          {/* Mandibles / Grin */}
          <path d="M60 104 L70 112 L80 104 L90 112 L100 104" fill="none" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ) : (
        monster.appearance !== 'slime' && (
          <g>
            {/* Horns / Wings */}
            <path d="M36 68 L14 38 L48 52 Z" fill={c2} stroke="#1e293b" strokeWidth="2.5" />
            <path d="M124 68 L146 38 L112 52 Z" fill={c2} stroke="#1e293b" strokeWidth="2.5" />
            {/* Body */}
            <rect x="42" y="50" width="76" height="82" rx="32" fill={c1} stroke="#1e293b" strokeWidth="3.5" />
            {/* Belly */}
            <ellipse cx="80" cy="102" rx="24" ry="20" fill={c2} opacity="0.82" />
            {/* Expressive Cartoon Eyes */}
            <circle cx="64" cy="76" r="8.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
            <circle cx="96" cy="76" r="8.5" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
            <circle cx="65" cy="77" r="4.2" fill="#0f172a" />
            <circle cx="95" cy="77" r="4.2" fill="#0f172a" />
            {/* Eyebrows */}
            <path d="M54 65 L72 70" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M106 65 L88 70" stroke="#0f172a" strokeWidth="3.2" strokeLinecap="round" />
            {/* Little Fang Grin */}
            <path d="M64 94 Q80 104 96 94" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
            <polygon points="69,96 73,104 77,97" fill="#ffffff" />
            <polygon points="83,97 87,104 91,96" fill="#ffffff" />
          </g>
        )
      )}
    </svg>
  );
};
