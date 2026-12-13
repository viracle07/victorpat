export const aboutImages = [
  { file: 'moon.webp', position: 'top-[4%] left-[1%] w-[120px] sm:left-[2%] sm:w-[160px] md:left-[4%] md:w-[210px]', x: -80, delay: 0.1 },
  { file: 'object.webp', position: 'bottom-[8%] left-[3%] w-[100px] sm:left-[6%] sm:w-[140px] md:left-[10%] md:w-[180px]', x: -80, delay: 0.25 },
  { file: 'lego.webp', position: 'top-[4%] right-[1%] w-[120px] sm:right-[2%] sm:w-[160px] md:right-[4%] md:w-[210px]', x: 80, delay: 0.15 },
  { file: 'group.webp', position: 'bottom-[8%] right-[3%] w-[130px] sm:right-[6%] sm:w-[170px] md:right-[10%] md:w-[220px]', x: 80, delay: 0.3 },
].map(({ file, ...item }) => ({ ...item, src: '/artwork/' + file }));
