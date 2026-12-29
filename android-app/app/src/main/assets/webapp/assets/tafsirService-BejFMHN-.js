var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
class TafsirService {
  constructor() {
    __publicField(this, "tafsirMap", /* @__PURE__ */ new Map());
    __publicField(this, "loadPromise", null);
    __publicField(this, "isLoaded", false);
  }
  async loadTafsir() {
    if (this.isLoaded) return;
    if (this.loadPromise) return this.loadPromise;
    this.loadPromise = (async () => {
      const res = await fetch("/tafser/tafseer.json");
      if (!res.ok) {
        throw new Error("تعذر تحميل ملف التفسير");
      }
      const list = await res.json();
      const map = /* @__PURE__ */ new Map();
      for (const item of list) {
        map.set(`${item.number}_${item.aya}`, String(item.text));
      }
      this.tafsirMap = map;
      this.isLoaded = true;
    })();
    try {
      await this.loadPromise;
    } finally {
      if (!this.isLoaded) {
        this.loadPromise = null;
      }
    }
  }
  getTafsir(surah, ayah) {
    return this.tafsirMap.get(`${surah}_${ayah}`) ?? "لا يتوفر تفسير لهذه الآية حالياً.";
  }
}
const tafsirService = new TafsirService();
export {
  tafsirService as t
};
