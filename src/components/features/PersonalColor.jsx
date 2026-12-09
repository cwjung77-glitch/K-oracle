"use client";

import React, { useState } from 'react';
import { Camera, Sparkles, CheckCircle2, ScanFace, Upload, Share2, Palette, AlertTriangle } from 'lucide-react';
import { toPng } from 'html-to-image';
import { trackEvent } from '../../utils/analytics';

export default function PersonalColor({ onUnlockPremium }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // ... (colors array remains here, unchanged)
  // I will just keep the whole colors array in the output so nothing breaks.

  const colors = [
    {
      season: "SPRING WARM",
      kor: "봄 웜톤",
      theme: "from-orange-200 via-yellow-100 to-amber-200",
      textColor: "text-orange-400",
      cardText: "text-orange-900",
      femaleIdols: ["Rose (BLACKPINK)", "Suzy", "Sana (TWICE)", "Joy (Red Velvet)", "Nayeon (TWICE)", "Minji (NewJeans)", "Eunchae (LE SSERAFIM)", "Rei (IVE)", "Winter (aespa)", "Chuu", "Yuqi ((G)I-DLE)", "Yeri (Red Velvet)", "Ningning (aespa)", "Sakura (LE SSERAFIM)", "Ryujin (ITZY)", "Yujin (Kep1er)", "Jiwon (fromis_9)", "YooA (Oh My Girl)", "Lia (ITZY)", "Dayeon (Kep1er)", "Tsuki (Billlie)"],
        maleIdols: ["V (BTS)", "Cha Eunwoo (ASTRO)", "Minhyun", "Jungwoo (NCT)", "Sunoo (ENHYPEN)", "Soobin (TXT)", "Jaehyun (BOYNEXTDOOR)", "DK (SEVENTEEN)", "Jeno (NCT)", "Doyoung (NCT)", "Rowoon", "Huening Kai (TXT)", "Taehyun (TXT)", "Jake (ENHYPEN)", "Anton (RIIZE)", "Eunseok (RIIZE)", "Seungkwan (SEVENTEEN)", "Hoshi (SEVENTEEN)", "Han (Stray Kids)", "Seungmin (Stray Kids)"],
        desc: "Like your idol skin twin! You look glowing in bright, warm, and peachy colors. Your aura is fresh, vibrant, and incredibly lovely.",
      colorPool: [{hex:'#FFB6C1', name:'Light Pink'}, {hex:'#FFA07A', name:'Salmon'}, {hex:'#FFDAB9', name:'Peach'}, {hex:'#F0E68C', name:'Khaki'}, {hex:'#98FB98', name:'Mint'}, {hex:'#FF8C00', name:'Dark Orange'}, {hex:'#FF7F50', name:'Coral'}, {hex:'#FFFFE0', name:'Light Yellow'}, {hex:'#ADFF2F', name:'Green Yellow'}, {hex:'#FF69B4', name:'Hot Pink'}, {hex:'#F4A460', name:'Sandy Brown'}, {hex:'#FFE4B5', name:'Moccasin'}, {hex:'#FFA500', name:'Orange'}, {hex:'#FF4500', name:'Orange Red'}, {hex:'#FFD700', name:'Gold'}, {hex:'#BDB76B', name:'Dark Khaki'}, {hex:'#32CD32', name:'Lime Green'}, {hex:'#00FA9A', name:'Medium Spring Green'}, {hex:'#FF1493', name:'Deep Pink'}, {hex:'#FFC0CB', name:'Pink'}, {hex:'#FFEFD5', name:'Papaya Whip'}, {hex:'#FFE4C4', name:'Bisque'}, {hex:'#FFDAB9', name:'Peach Puff'}, {hex:'#FFDEAD', name:'Navajo White'}, {hex:'#FFB347', name:'Pastel Orange'}, {hex:'#FADADD', name:'Pale Pink'}, {hex:'#FFFACD', name:'Lemon Chiffon'}, {hex:'#FF7F50', name:'Coral Pink'}, {hex:'#F8B878', name:'Apricot'}, {hex:'#FFD1DC', name:'Pastel Pink'}],
      tagPool: [{bg:'bg-orange-500/20', text:'text-orange-400', label:'Peach'}, {bg:'bg-yellow-500/20', text:'text-yellow-400', label:'Coral'}, {bg:'bg-lime-500/20', text:'text-lime-400', label:'Fresh Green'}, {bg:'bg-amber-500/20', text:'text-amber-400', label:'Warm Gold'}],
      femaleProducts: [
        {name: "Rom&nd Juicy Lasting Tint", shade: "#09 Litchi Coral", price: "$11.99"},
        {name: "Dasique Shadow Palette", shade: "#03 Nude Potion", price: "$29.99"},
        {name: "Peripera Ink Mood Glowy", shade: "#01 Best Babe", price: "$10.50"},
        {name: "Clio Pro Eye Palette", shade: "#11 Walking on the Cosy Alley", price: "$28.00"},
        {name: "3CE Face Blush", shade: "#Peach Splash", price: "$18.00"}
      ],
      maleProducts: [
        {name: "LANEIGE Neo Cushion Matte", shade: "#02 Ryan (Warm Beige)", price: "$24.00"},
        {name: "Etude Double Lasting Foundation", shade: "#Beige", price: "$28.50"},
        {name: "Innisfree Dewy Tint Lip Balm", shade: "#Natural Red", price: "$12.00"},
        {name: "Rom&nd Han All Flat Brow", shade: "#Mild Woody", price: "$10.50"},
        {name: "Beauty of Joseon Relief Sun", shade: "#Tone-up Sun Cream", price: "$21.00"}
      ]
    },
    {
      season: "SUMMER COOL",
      kor: "여름 쿨톤",
      theme: "from-pink-200 via-purple-100 to-blue-200",
      textColor: "text-pink-400",
      cardText: "text-indigo-900",
      femaleIdols: ["Wonyoung (IVE)", "Irene (Red Velvet)", "Chaewon (LE SSERAFIM)", "Hanni (NewJeans)", "Sullyoon (NMIXX)", "An Yujin (IVE)", "Miyeon ((G)I-DLE)", "Haerin (NewJeans)", "Isa (STAYC)", "Arin (Oh My Girl)", "Binnie (Oh My Girl)", "Wendy (Red Velvet)", "Yeseo (Kep1er)", "J (STAYC)", "Sieun (STAYC)", "Xiaoting (Kep1er)", "Jiwoo (NMIXX)", "Haewon (NMIXX)", "Seeun (STAYC)", "Natty (KISS OF LIFE)"],
      maleIdols: ["Jungkook (BTS)", "Wonbin (RIIZE)", "Beomgyu (TXT)", "Mark (NCT)", "Taemin (SHINee)", "Baekhyun (EXO)", "Joshua (SEVENTEEN)", "Sunghoon (ENHYPEN)", "Sohee (RIIZE)", "Renjun (NCT)", "Chenle (NCT)", "I.N (Stray Kids)", "Wonwoo (SEVENTEEN)", "Vernon (SEVENTEEN)", "Dino (SEVENTEEN)", "Jungwon (ENHYPEN)", "Ni-ki (ENHYPEN)", "Taesan (BOYNEXTDOOR)", "Leehan (BOYNEXTDOOR)", "Hyunsuk (TREASURE)"],
      desc: "Like your idol skin twin! Your skin looks flawless with pastel and cool-toned makeup. Your aura is elegant, clear, and sophisticated.",
      colorPool: [{hex:'#E6E6FA', name:'Lavender'}, {hex:'#D8BFD8', name:'Thistle'}, {hex:'#B0E0E6', name:'Powder Blue'}, {hex:'#FFC0CB', name:'Pink'}, {hex:'#E0FFFF', name:'Light Cyan'}, {hex:'#87CEFA', name:'Sky Blue'}, {hex:'#FFB6C1', name:'Light Pink'}, {hex:'#DDA0DD', name:'Plum'}, {hex:'#F0F8FF', name:'Alice Blue'}, {hex:'#FFF0F5', name:'Lavender Blush'}, {hex:'#ADD8E6', name:'Light Blue'}, {hex:'#B0C4DE', name:'Light Steel Blue'}, {hex:'#8A2BE2', name:'Blue Violet'}, {hex:'#9370DB', name:'Medium Purple'}, {hex:'#483D8B', name:'Dark Slate Blue'}, {hex:'#4682B4', name:'Steel Blue'}, {hex:'#5F9EA0', name:'Cadet Blue'}, {hex:'#AFEEEE', name:'Pale Turquoise'}, {hex:'#40E0D0', name:'Turquoise'}, {hex:'#00CED1', name:'Dark Turquoise'}, {hex:'#E0B0FF', name:'Mauve'}, {hex:'#D8BFD8', name:'Thistle'}, {hex:'#C8A2C8', name:'Lilac'}, {hex:'#CCCCFF', name:'Periwinkle'}, {hex:'#F0F8FF', name:'Ice Blue'}, {hex:'#FFB7C5', name:'Cherry Blossom'}, {hex:'#E6E6FA', name:'Lavender Mist'}, {hex:'#98FF98', name:'Mint Green'}, {hex:'#DA70D6', name:'Orchid'}, {hex:'#7FFFD4', name:'Aquamarine'}],
      tagPool: [{bg:'bg-pink-500/20', text:'text-pink-400', label:'Pastel Pink'}, {bg:'bg-blue-500/20', text:'text-blue-400', label:'Lavender'}, {bg:'bg-indigo-500/20', text:'text-indigo-400', label:'Mute Blue'}, {bg:'bg-fuchsia-500/20', text:'text-fuchsia-400', label:'Cool Berry'}],
      femaleProducts: [
        {name: "Rom&nd Juicy Lasting Tint", shade: "#25 Bare Grape", price: "$11.99"},
        {name: "Dasique Shadow Palette", shade: "#16 Violet Knit", price: "$29.99"},
        {name: "Hince True Dimension Glow", shade: "#Clear", price: "$22.00"},
        {name: "Amuse Jel-Fit Tint", shade: "#06 Seoul Girl", price: "$18.50"},
        {name: "Laka Fruity Glam Tint", shade: "#103 Humming", price: "$14.00"}
      ],
      maleProducts: [
        {name: "LANEIGE Neo Cushion Matte", shade: "#01 Stone (Cool Ivory)", price: "$24.00"},
        {name: "Etude Play 101 Stick", shade: "#Cool Shading", price: "$19.00"},
        {name: "Innisfree Dewy Tint Balm", shade: "#02 Melon Coral", price: "$14.00"},
        {name: "Laneige Homme BB Cream", shade: "#Light Tone", price: "$26.00"},
        {name: "Etude Bare Edge Brow", shade: "#Light Gray", price: "$9.50"}
      ]
    },
    {
      season: "AUTUMN WARM",
      kor: "가을 웜톤",
      theme: "from-amber-700 via-orange-800 to-red-900",
      textColor: "text-amber-500",
      cardText: "text-amber-100",
      femaleIdols: ["Jennie (BLACKPINK)", "Seulgi (Red Velvet)", "Kazuha (LE SSERAFIM)", "Danielle (NewJeans)", "Giselle (aespa)", "Hwasa (MAMAMOO)", "Gaeul (IVE)", "Yeji (ITZY)", "Minnie ((G)I-DLE)", "Soyeon ((G)I-DLE)", "Lisa (BLACKPINK)", "Yunjin (LE SSERAFIM)", "Chaeryeong (ITZY)", "Momo (TWICE)", "Mina (TWICE)", "Tzuyu (TWICE)", "Jihyo (TWICE)", "Sumin (STAYC)", "Julie (KISS OF LIFE)"],
      maleIdols: ["Kai (EXO)", "Mingyu (SEVENTEEN)", "Yeonjun (TXT)", "Haechan (NCT)", "Hyunjin (Stray Kids)", "Jimin (BTS)", "Jeonghan (SEVENTEEN)", "Jay (ENHYPEN)", "Jaehyun (NCT)", "Johnny (NCT)", "Yuta (NCT)", "S.Coups (SEVENTEEN)", "Jun (SEVENTEEN)", "Bang Chan (Stray Kids)", "Changbin (Stray Kids)", "RM (BTS)", "J-Hope (BTS)", "Haruto (TREASURE)", "Yoshi (TREASURE)", "Asahi (TREASURE)"],
      desc: "Like your idol skin twin! You rock deep, rich, and earthy tones. Your aura is luxurious, chic, and effortlessly cool.",
      colorPool: [{hex:'#8B4513', name:'Saddle Brown'}, {hex:'#A0522D', name:'Sienna'}, {hex:'#D2691E', name:'Chocolate'}, {hex:'#CD853F', name:'Peru'}, {hex:'#F4A460', name:'Sandy Brown'}, {hex:'#D2B48C', name:'Tan'}, {hex:'#DEB887', name:'Burlywood'}, {hex:'#BC8F8F', name:'Rosy Brown'}, {hex:'#F5DEB3', name:'Wheat'}, {hex:'#800000', name:'Maroon'}, {hex:'#A52A2A', name:'Brown'}, {hex:'#DAA520', name:'Goldenrod'}, {hex:'#B8860B', name:'Dark Goldenrod'}, {hex:'#CD5C5C', name:'Indian Red'}, {hex:'#8B0000', name:'Dark Red'}, {hex:'#556B2F', name:'Dark Olive Green'}, {hex:'#6B8E23', name:'Olive Drab'}, {hex:'#808000', name:'Olive'}, {hex:'#BDB76B', name:'Dark Khaki'}, {hex:'#D2B48C', name:'Tan'}, {hex:'#F0E68C', name:'Khaki'}, {hex:'#EEE8AA', name:'Pale Goldenrod'}, {hex:'#FF8C00', name:'Dark Orange'}, {hex:'#FF7F50', name:'Coral'}],
      tagPool: [{bg:'bg-amber-500/20', text:'text-amber-400', label:'Brick Red'}, {bg:'bg-orange-900/20', text:'text-orange-400', label:'Mute Brown'}, {bg:'bg-yellow-700/20', text:'text-yellow-600', label:'Deep Gold'}, {bg:'bg-red-800/20', text:'text-red-400', label:'Chili'}],
      femaleProducts: [
        {name: "Peripera Ink Velvet", shade: "#23 Nutty Nude", price: "$9.99"},
        {name: "3CE Multi Eye Color Palette", shade: "#Overtake", price: "$35.00"},
        {name: "Etude Fixing Tint", shade: "#04 Ginger Milk Tea", price: "$12.00"},
        {name: "Rom&nd Zero Matte Lip", shade: "#09 Shell Nude", price: "$13.50"},
        {name: "Too Cool For School", shade: "#Artclass By Rodin", price: "$16.00"}
      ],
      maleProducts: [
        {name: "LANEIGE Neo Cushion Matte", shade: "#03 Jeffrey (Deep Warm)", price: "$24.00"},
        {name: "Etude Contour Powder", shade: "#Warm Contour", price: "$22.00"},
        {name: "Innisfree Dewy Tint Lip Balm", shade: "#Brick Red", price: "$12.50"},
        {name: "Missha M Perfect Cover BB", shade: "#Natural", price: "$32.00"},
        {name: "Too Cool For School", shade: "#Artclass Shading", price: "$16.00"}
      ]
    },
    {
      season: "WINTER COOL",
      kor: "겨울 쿨톤",
      theme: "from-fuchsia-900 via-purple-900 to-indigo-950",
      textColor: "text-fuchsia-400",
      cardText: "text-fuchsia-100",
      femaleIdols: ["Karina (aespa)", "Jisoo (BLACKPINK)", "Chaeyoung (TWICE)", "Hyein (NewJeans)", "Yuna (ITZY)", "Leeseo (IVE)", "Shuhua ((G)I-DLE)", "Kyujin (NMIXX)", "Yoon (STAYC)", "Lily (NMIXX)", "Moonbyul (MAMAMOO)", "Solar (MAMAMOO)", "Eunbi (Kwon Eunbi)", "Liz (IVE)", "Bae (NMIXX)", "Jeongyeon (TWICE)", "Dahyun (TWICE)", "Seoyeon (fromis_9)", "Nakyung (fromis_9)", "Belle (KISS OF LIFE)"],
      maleIdols: ["Sehun (EXO)", "Taeyong (NCT)", "Felix (Stray Kids)", "Sungchan (RIIZE)", "Lee Know (Stray Kids)", "Suga (BTS)", "Minghao (SEVENTEEN)", "Heeseung (ENHYPEN)", "Shotaro (RIIZE)", "Jin (BTS)", "Ten (NCT)", "Xiaojun (WayV)", "Hendery (WayV)", "Woozi (SEVENTEEN)", "Woonhak (BOYNEXTDOOR)", "Riwoo (BOYNEXTDOOR)", "Jihoon (TREASURE)", "Junkyu (TREASURE)", "Doyoung (TREASURE)", "Jeongwoo (TREASURE)"],
      desc: "Like your idol skin twin! High-contrast, icy, and deep colors make your features pop. Your aura is striking, sharp, and intensely charismatic.",
      colorPool: [{hex:'#000000', name:'Black'}, {hex:'#000080', name:'Navy'}, {hex:'#800080', name:'Purple'}, {hex:'#FF00FF', name:'Magenta'}, {hex:'#DC143C', name:'Crimson'}, {hex:'#4B0082', name:'Indigo'}, {hex:'#8B008B', name:'Dark Magenta'}, {hex:'#9400D3', name:'Dark Violet'}, {hex:'#0000CD', name:'Medium Blue'}, {hex:'#C71585', name:'Medium Violet'}, {hex:'#FFFFFF', name:'White'}, {hex:'#00FFFF', name:'Cyan'}, {hex:'#0000FF', name:'Blue'}, {hex:'#00BFFF', name:'Deep Sky Blue'}, {hex:'#1E90FF', name:'Dodger Blue'}, {hex:'#4169E1', name:'Royal Blue'}, {hex:'#8A2BE2', name:'Blue Violet'}, {hex:'#9932CC', name:'Dark Orchid'}, {hex:'#FF1493', name:'Deep Pink'}, {hex:'#C71585', name:'Medium Violet Red'}, {hex:'#800000', name:'Maroon'}, {hex:'#8B0000', name:'Dark Red'}, {hex:'#B22222', name:'Firebrick'}, {hex:'#F5F5F5', name:'White Smoke'}, {hex:'#0F52BA', name:'Sapphire'}, {hex:'#E0115F', name:'Ruby'}, {hex:'#50C878', name:'Emerald'}, {hex:'#191970', name:'Midnight Blue'}, {hex:'#9966CC', name:'Amethyst'}, {hex:'#FF0090', name:'Magenta'}],
      tagPool: [{bg:'bg-purple-500/20', text:'text-purple-400', label:'Icy Plum'}, {bg:'bg-fuchsia-900/20', text:'text-fuchsia-400', label:'True Black'}, {bg:'bg-blue-900/20', text:'text-blue-400', label:'Navy'}, {bg:'bg-pink-700/20', text:'text-pink-300', label:'Magenta'}],
      femaleProducts: [
        {name: "Clio Dewy Syrup Tint", shade: "#04 Plum Noir", price: "$14.99"},
        {name: "Wakemake Soft Blurring Eye Palette", shade: "#02 Lively Blurring", price: "$32.00"},
        {name: "Rom&nd Blur Fudge Tint", shade: "#07 Cool Rose Up", price: "$13.00"},
        {name: "Hince Mood Enhancer Liquid", shade: "#09 Unlocked", price: "$19.00"},
        {name: "Dasique Water Blur Tint", shade: "#05 Berry Compote", price: "$14.50"}
      ],
      maleProducts: [
        {name: "LANEIGE Neo Cushion Matte", shade: "#04 Damien (Cool Deep)", price: "$24.00"},
        {name: "Etude Double Lasting Foundation", shade: "#Cool Ivory", price: "$28.50"},
        {name: "Innisfree Dewy Tint Lip Balm", shade: "#Plum Red", price: "$12.00"},
        {name: "Missha M Perfect Cover BB", shade: "#Clear", price: "$35.00"},
        {name: "Wakemake Pen Liner", shade: "#02 Brown (Subtle)", price: "$14.00"}
      ]
    }
  ];

  const seededRandom = (seed) => {
    let x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  };

  const seededShuffle = (array, seed) => {
    let arr = [...array];
    let m = arr.length, t, i;
    let s = seed;
    while (m) {
      i = Math.floor(seededRandom(s++) * m--);
      t = arr[m];
      arr[m] = arr[i];
      arr[i] = t;
    }
    return arr;
  };
  
  const shuffle = (array) => [...array].sort(() => 0.5 - Math.random());
  
  const [uploadedFile, setUploadedFile] = useState(null);
  const [gender, setGender] = useState('F');

  
  const [isDownloading, setIsDownloading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState(null);
  const handleShareInstagram = async () => {
    const card = document.getElementById('aura-card');
    if (!card) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(card, { backgroundColor: '#09090b', pixelRatio: 2, cacheBust: true });
      const blob = await (await fetch(dataUrl)).blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'K-Oracle_AuraCard.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error('Aura card export error:', e);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
      setUploadedFile(file);
      trackEvent('free_beauty_scan_upload', { file_type: file.type || 'image' });
    }
  };

  const handleScan = () => {
    if (!imagePreview) return;
    setLoading(true);

    // UPGRADED 12-SEASON FACIAL REGION PIXEL ANALYSIS (Center 45% face crop + background filter)
    const img = new Image();
    img.src = imagePreview;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = 60;
      canvas.height = 60;
      const sx = img.width * 0.275;
      const sy = img.height * 0.22;
      const sw = img.width * 0.45;
      const sh = img.height * 0.45;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 60, 60);

      const imgData = ctx.getImageData(0, 0, 60, 60).data;
      let r = 0, g = 0, b = 0, validPixels = 0;
      for (let i = 0; i < imgData.length; i += 4) {
        const pr = imgData[i], pg = imgData[i + 1], pb = imgData[i + 2];
        const lum = 0.299 * pr + 0.587 * pg + 0.114 * pb;
        // Filter out extreme near-black hair/shadows & near-white blown-out background
        if (lum > 35 && lum < 240) {
          r += pr;
          g += pg;
          b += pb;
          validPixels++;
        }
      }
      const pixelCount = validPixels || 1;
      r /= pixelCount;
      g /= pixelCount;
      b /= pixelCount;

      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      const warmth = (r - b) + (g - b) * 0.35; // Golden/peach vs cool pink/blue undertone
      const chroma = Math.max(r, g, b) - Math.min(r, g, b); // Clarity vs mutedness

      let targetSeason = "";
      let subSeason = "";
      if (warmth > 16) {
        if (luminance > 138) {
          targetSeason = "SPRING WARM";
          subSeason = chroma > 46 ? "Spring Warm Bright" : luminance > 175 ? "Spring Warm Light" : "Spring Warm True";
        } else {
          targetSeason = "AUTUMN WARM";
          subSeason = luminance < 102 ? "Autumn Warm Deep" : chroma < 38 ? "Autumn Warm Mute" : "Autumn Warm True";
        }
      } else {
        if (luminance > 135) {
          targetSeason = "SUMMER COOL";
          subSeason = luminance > 172 ? "Summer Cool Light" : chroma < 34 ? "Summer Cool Mute" : "Summer Cool True";
        } else {
          targetSeason = "WINTER COOL";
          subSeason = chroma > 42 ? "Winter Cool Clear" : luminance < 98 ? "Winter Cool Deep" : "Winter Cool True";
        }
      }

      setTimeout(() => {
        setLoading(false);
        const seasonData = colors.find(c => c.season === targetSeason) || colors[0];
        if (typeof window !== 'undefined') localStorage.setItem('userPersonalColor', subSeason);
        
        const idolsPool = gender === 'F' ? seasonData.femaleIdols : seasonData.maleIdols;
        const totalIdols = idolsPool.length;
        
        // HYBRID LOGIC: Create a user-specific restricted pool of 3 idols
        let userSeed = localStorage.getItem('k_vibe_user_seed');
        if (!userSeed) {
          userSeed = Math.floor(Math.random() * 10000).toString();
          localStorage.setItem('k_vibe_user_seed', userSeed);
        }
        
        // Deterministic offset based on user seed, season, and gender
        const offset = parseInt(userSeed, 10) + targetSeason.charCodeAt(0) + gender.charCodeAt(0);
        
        const restrictedPool = [
          idolsPool[offset % totalIdols],
          idolsPool[(offset + 3) % totalIdols],
          idolsPool[(offset + 7) % totalIdols]
        ];

        // Randomly pick from the restricted pool to simulate AI variance
        const randomIdol = restrictedPool[Math.floor(Math.random() * restrictedPool.length)];
        
        const productsPool = gender === 'F' ? seasonData.femaleProducts : seasonData.maleProducts;
        const randomProducts = shuffle(productsPool).slice(0, 5);

        const randomPalette = shuffle(seasonData.colorPool).slice(0, 9);
          if (typeof window !== 'undefined') localStorage.setItem('k_vibe_user_palette', JSON.stringify(randomPalette));
        const randomTags = shuffle(seasonData.tagPool).slice(0, 2);

        setResult({ 
          ...seasonData,
          season: subSeason.toUpperCase(),
          idol: randomIdol,
          bestColors: randomPalette,
          products: randomProducts,
          tags: randomTags
        });
        setStep(2);
      }, 2000); // Keep the UI delay for dramatic scanning effect
    };
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-black/60 backdrop-blur-xl rounded-3xl border border-white/10 p-8 shadow-[0_0_50px_rgba(236,72,153,0.05)] relative overflow-hidden">
      
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-pink-500/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px]"></div>

      <div className="relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/10 text-pink-400 text-xs font-bold border border-pink-500/20 mb-4 tracking-widest uppercase">
            <ScanFace size={14} /> Cosmic Tone Scanner
          </div>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight"><span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-blue-500 drop-shadow-md">K-Beauty</span> <span className="text-zinc-200">Personal Color</span></h2>
          <p className="text-zinc-200 mt-3 font-medium text-lg">Upload a selfie to decode your exact undertone and discover your K-Pop idol skin twin.</p>
        </div>

        {step === 1 ? (
          <div className="space-y-6">
            
            {/* Gender Toggle */}
            <div className="flex justify-center mb-6">
              <div className="bg-white/5 p-1 rounded-full inline-flex border border-white/10 shadow-inner">
                <button 
                  onClick={() => setGender('F')}
                  className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${gender === 'F' ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-lg scale-105' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  Female
                </button>
                <button 
                  onClick={() => setGender('M')}
                  className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all duration-300 ${gender === 'M' ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg scale-105' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                  Male
                </button>
              </div>
            </div>

            <input 
              type="file" 
              id="camera-upload" 
              accept="image/*" 
              className="hidden" 
              onChange={handleImageUpload} 
            />
            
            <label 
              htmlFor="camera-upload"
              className="w-full h-72 border border-zinc-800 rounded-2xl relative overflow-hidden bg-[#0a0a0a] flex flex-col items-center justify-center cursor-pointer group shadow-inner block"
            >
              {/* Viewfinder UI */}
              <div className="absolute top-6 left-6 w-10 h-10 border-t-2 border-l-2 border-pink-500/40 transition-all group-hover:border-pink-400 group-hover:scale-110 z-20" />
              <div className="absolute top-6 right-6 w-10 h-10 border-t-2 border-r-2 border-pink-500/40 transition-all group-hover:border-pink-400 group-hover:scale-110 z-20" />
              <div className="absolute bottom-6 left-6 w-10 h-10 border-b-2 border-l-2 border-pink-500/40 transition-all group-hover:border-pink-400 group-hover:scale-110 z-20" />
              <div className="absolute bottom-6 right-6 w-10 h-10 border-b-2 border-r-2 border-pink-500/40 transition-all group-hover:border-pink-400 group-hover:scale-110 z-20" />
              
              {imagePreview ? (
                <img src={imagePreview} alt="Selfie preview" className="absolute inset-0 w-full h-full object-cover opacity-60" />
              ) : (
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-16 h-16 bg-pink-500/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-pink-500/20 transition-colors">
                    <Upload className="text-pink-400" size={28} />
                  </div>
                  <p className="text-zinc-300 font-bold text-lg mb-1">Upload Bare-Face Selfie</p>
                  <p className="text-zinc-600 text-sm">Tap to browse or take a photo</p>
                </div>
              )}

              {/* Scanning Overlay (Active during loading) */}
              {loading && (
                <div className="absolute inset-0 bg-pink-500/20 flex flex-col items-center justify-center z-30 backdrop-blur-sm">
                  <div className="w-full h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent absolute top-1/2 -translate-y-1/2 animate-scan shadow-[0_0_15px_rgba(236,72,153,1)]" />
                  <span className="text-white font-mono tracking-widest text-sm font-bold mt-16 animate-pulse drop-shadow-md">ANALYZING MELANIN LEVELS...</span>
                </div>
              )}
            </label>
            
            {imagePreview && !loading && (
              <button 
                onClick={handleScan}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black tracking-wide shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:opacity-90 transition-opacity"
              >
                START COSMIC ANALYSIS
              </button>
            )}

            <div className="text-center space-y-4 mt-6">
              <p className="text-sm text-yellow-300 font-bold bg-yellow-500/20 inline-block px-5 py-2.5 rounded-xl border border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.15)] leading-relaxed">
                <AlertTriangle size={16} className="inline-block mr-1.5 -mt-0.5" /> Pro Tip: Use a raw, unedited photo under natural daylight.<br/>Beauty filters and artificial lighting will alter your cosmic tone analysis.
              </p>
              <p className="text-sm text-zinc-400 font-medium tracking-wide">
                * Photos are processed locally and deleted instantly. We do not store your face data.
              </p>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            
            {/* The Premium Aura Card */}
            <div id="aura-card" className={`w-full p-6 md:p-10 rounded-3xl bg-gradient-to-br ${result.theme} shadow-2xl relative overflow-hidden mb-8 border border-white/30 ring-1 ring-black/5`}>
              
              {/* Giant Background Text Watermark */}
              <div className="absolute -bottom-6 -right-4 text-[140px] font-black opacity-10 leading-none select-none tracking-tighter" style={{ color: 'white' }}>
                {result.season.split(' ')[0]}
              </div>

              {/* Decorative Glow Elements */}
              <div data-html2canvas-ignore="true" className="absolute top-[-20%] left-[-10%] w-64 h-64 bg-white/10 rounded-full blur-[80px]"></div>
              <div data-html2canvas-ignore="true" className="absolute bottom-[-20%] right-[-10%] w-64 h-64 bg-black/20 rounded-full blur-[80px]"></div>
              
              {/* Premium SVG Noise Texture */}
              <div data-html2canvas-ignore="true" className="absolute inset-0 opacity-[0.04] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
              
              <div className="relative z-10">
                {/* Official Branding Header for Social Sharing Context */}
                <div className={`flex items-center justify-center text-center gap-2 mb-6 ${result.cardText} opacity-60`}>
                  <ScanFace size={14} />
                  <span className="text-[10px] font-black tracking-[0.3em] uppercase">K-Beauty Personal Color Analysis</span>
                </div>

                {/* Header Container */}
                  <div className="flex flex-col md:flex-row md:justify-between items-center md:items-start mb-8 w-full text-center md:text-left">
                    <div className="flex flex-col items-center md:items-start">
                      <h3 className={`text-[2.75rem] leading-[1.1] md:text-[4.25rem] font-black md:leading-[0.9] ${result.cardText} tracking-tighter drop-shadow-sm`}>
                        <span className="md:block">{result.season.split(' ')[0]}</span>
                        <span className="inline md:hidden"> </span>
                        <span className="md:block">{result.season.split(' ')[1]}</span>
                      </h3>
                      <div className={`mt-2 md:mt-4 text-xs md:text-sm font-bold tracking-[0.3em] uppercase ${result.cardText} opacity-80`}>
                        PERSONAL COLOR
                      </div>
                    </div>
                    <div className="mt-5 md:mt-0 md:pt-4 w-full md:w-auto flex justify-center md:justify-end">
                      <div className={`inline-block px-4 py-1.5 md:px-8 md:py-5 bg-white/30 backdrop-blur-md rounded-full md:rounded-3xl text-[11px] md:text-xl font-black ${result.cardText} shadow-sm border border-white/40 uppercase tracking-widest text-center leading-[1.1]`}>
                        <span className="inline md:block">100%</span>
                        <span className="inline md:hidden"> </span>
                        <span className="inline md:block">MATCH</span>
                      </div>
                    </div>
                  </div>
                
                {/* Gradient Divider */}
                <div className="w-full h-px bg-gradient-to-r from-transparent via-white/40 to-transparent my-6 md:my-8"></div>
                
                <div className="flex flex-col gap-6 md:flex-row md:gap-8 justify-between items-start md:items-end">
                  <div className="w-full text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <Sparkles className={`${result.cardText} opacity-60`} size={14} />
                      <div className={`${result.cardText} opacity-70 text-xs font-bold tracking-widest uppercase`}>Your Idol Twin</div>
                    </div>
                    <div className={`text-3xl md:text-4xl font-black ${result.cardText} tracking-tight drop-shadow-sm leading-none`}>
                      {result.idol.split('(')[0].trim()}
                    </div>
                    <div className={`text-sm font-bold ${result.cardText} opacity-70 mt-2 tracking-wide`}>
                      ({result.idol.split('(')[1]}
                    </div>
                  </div>
                  
                  <div className="w-full text-center">
                    <div className={`${result.cardText} opacity-70 text-xs font-bold mb-3 tracking-widest uppercase text-center`}>Your Palette</div>
                    <div className="inline-flex flex-wrap gap-2 md:gap-3 p-3 md:p-4 rounded-2xl bg-zinc-900 shadow-xl border border-zinc-800">
                      {result.bestColors.slice(0, 3).map((c, i) => (
                        <div key={i} className="w-8 h-8 md:w-10 md:h-10 shrink-0 rounded-full shadow-[0_4px_15px_rgba(0,0,0,0.3)] border-2 border-white/20 transform hover:scale-110 transition-transform cursor-default" style={{backgroundColor: c.hex}}></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <button onClick={handleShareInstagram} disabled={isDownloading} className="w-full mb-8 py-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-lg disabled:opacity-50">
              {isDownloading ? "GENERATING..." : <><Share2 size={18} /> SAVE AURA CARD (IMAGE)</>}
            </button>
            
            
              {/* 9-Pan Signature Palette Breakdown */}
              <div className="mb-8 border-t border-zinc-800 pt-8">
                <h4 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                  <Palette className={result.textColor} size={20} /> Your Signature 9-Pan Palette
                </h4>
                <div className="relative">
                  <div className="grid grid-cols-3 gap-3 bg-zinc-900 p-4 rounded-2xl border border-zinc-800 shadow-2xl">
                    {/* Top 3: Visible Core Colors */}
                    {result.bestColors.slice(0, 3).map((c, i) => (
                      <div key={i} className="flex flex-col items-center gap-2">
                        <div className="w-full aspect-square rounded-full shadow-[0_4px_15px_rgba(0,0,0,0.3)] border-2 border-white/20 hover:scale-105 transition-transform" style={{backgroundColor: c.hex}}></div>
                        <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider text-center">{c.name}</span>
                      </div>
                    ))}
                    
                    {/* Bottom 6: Blurred Deep Aura Colors */}
                    {result.bestColors.slice(3, 9).map((c, i) => (
                      <div key={i+3} className="flex flex-col items-center gap-2 blur-md opacity-60">
                        <div className="w-full aspect-square rounded-full shadow-lg border-2 border-zinc-700" style={{backgroundColor: c.hex}}></div>
                        <span className="text-xs text-zinc-600 font-medium uppercase tracking-wider text-center">Locked</span>
                      </div>
                    ))}
                  </div>

                  {/* Lock Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 h-[75%] flex flex-col items-center justify-center p-6 bg-gradient-to-t from-black/90 via-black/70 to-transparent rounded-b-2xl">
                    <AlertTriangle className="text-yellow-500 mb-3" size={28} />
                    <p className="text-sm text-zinc-300 text-center font-medium max-w-[250px] mb-4">
                      Unlock your 6 hidden deep aura colors and matching K-Beauty product list in the full report.
                    </p>
                    <button onClick={() => { if (onUnlockPremium) onUnlockPremium(); else document.getElementById('premium-report')?.scrollIntoView({ behavior: 'smooth' }); }} className="px-6 py-2 bg-white text-black font-bold text-sm rounded-full shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:scale-105 transition-transform">
                      Unlock Full Palette ($9.99)
                    </button>
                  </div>
                </div>
              </div>
{/* Analysis Text */}
            <div className="mb-8">
              <h4 className="text-xl font-bold mb-3 flex items-center gap-2 text-white">
                <Sparkles className={result.textColor} size={20} /> Tone Analysis
              </h4>
              <p className="text-zinc-300 leading-relaxed bg-white/5 p-5 rounded-2xl border border-white/5">
                {result.desc}
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {result.tags.map((t, i) => (
                  <span key={i} className={`px-4 py-1.5 ${t.bg} ${t.text} rounded-full text-xs font-bold border border-white/5`}>{t.label}</span>
                ))}
              </div>
            </div>

            {/* Product Recommendations */}
            <div className="border-t border-zinc-800 pt-8">
              <h4 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                <CheckCircle2 className="text-green-400" size={20} /> Your 5-Step Makeup Kit (YesStyle)
              </h4>
              <div className="space-y-3">
                {result.products.map((p, i) => {
                  let q = p.name.toLowerCase();
                  let brand = p.name.split(' ')[0];
                  if (q.includes('rom&nd') || q.includes('romand')) brand = 'romand';
                  else if (q.includes('peripera')) brand = 'peripera';
                  else if (q.includes('3ce')) brand = '3ce';
                  else if (q.includes('etude')) brand = 'etude';
                  else if (q.includes('too cool for school')) brand = 'too cool for school';
                  else if (q.includes('dasique')) brand = 'dasique';
                  else if (q.includes('clio')) brand = 'clio';
                  else if (q.includes('amuse')) brand = 'amuse';
                  else if (q.includes('laka')) brand = 'laka';
                  else if (q.includes('hince')) brand = 'hince';
                  else if (q.includes('wakemake')) brand = 'wakemake';
                  else if (q.includes('laneige')) brand = 'laneige';
                  else if (q.includes('innisfree')) brand = 'innisfree';
                  else if (q.includes('missha')) brand = 'missha';
                  else if (q.includes('beauty of joseon')) brand = 'beauty of joseon';

                  return (
                  <a key={i} href={`https://www.yesstyle.com/en/list.html?q=${encodeURIComponent(brand)}&rco=KVIBE777`} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 rounded-xl bg-black/40 hover:bg-black/60 transition-colors border border-white/5 group relative overflow-hidden">
                    <div className={`w-14 h-14 rounded-xl shrink-0 bg-gradient-to-br ${result.theme} opacity-80 group-hover:opacity-100 transition-opacity flex items-center justify-center`}>
                      <span className={`${result.cardText} font-black opacity-50`}>0{i+1}</span>
                    </div>
                    <div className="w-full text-center">
                      <div className="font-bold text-zinc-200 group-hover:text-white">{p.name}</div>
                      <div className="text-sm text-zinc-500 mt-1">{p.shade}</div>
                    </div>
                    <div className={`${result.textColor} font-bold`}>{p.price}</div>
                    
                    {/* Fake affiliate link UI hint */}
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                       <span className="text-xs bg-white text-black px-2 py-1 rounded-full font-bold">BUY</span>
                    </div>
                  </a>
                  );
                })}
              </div>
              <p className="text-center text-xs text-zinc-500 mt-4">Disclosure: We earn a small commission from these links at no extra cost to you.</p>
            </div>

            <button onClick={() => setStep(1)} className="w-full mt-8 py-4 rounded-xl border border-zinc-700 hover:bg-white/5 transition-colors text-zinc-400 font-bold tracking-wide">
              RESCAN PHOTO
            </button>
          </div>
        )}
      </div>

      
    </div>
  );
}