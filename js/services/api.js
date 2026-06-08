// Data Service untuk fetch JSON
const DataService = {
  data: null,

  async init() {
    try {
      const response = await fetch("data/dataBahanAjar.json");
      if (!response.ok) throw new Error("Failed to load data");
      this.data = await response.json();
      return this.data;
    } catch (error) {
      console.error("Error loading data:", error);
      throw error;
    }
  },

  getAll() {
    return this.data;
  },

  getUpbjjList() {
    return this.data?.upbjjList || [];
  },

  getKategoriList() {
    return this.data?.kategoriList || [];
  },

  getStok() {
    return this.data?.stok || [];
  },

  getStokByKode(kode) {
    return this.data?.stok.find((item) => item.kode === kode);
  },

  addStok(newStok) {
    if (!this.data.stok) this.data.stok = [];
    this.data.stok.push(newStok);
    return newStok;
  },

  updateStok(kode, updatedStok) {
    const index = this.data.stok.findIndex((item) => item.kode === kode);
    if (index !== -1) {
      this.data.stok[index] = { ...this.data.stok[index], ...updatedStok };
      return this.data.stok[index];
    }
    return null;
  },

  deleteStok(kode) {
    const index = this.data.stok.findIndex((item) => item.kode === kode);
    if (index !== -1) {
      this.data.stok.splice(index, 1);
      return true;
    }
    return false;
  },

  checkDuplicateKode(kode) {
    return this.data?.stok.some((item) => item.kode === kode);
  },

  // ========== TRACKING FUNCTIONS ==========

  getTracking() {
    return this.data?.tracking || {};
  },

  getPaketList() {
    return this.data?.paket || [];
  },

  getPengirimanList() {
    return this.data?.pengirimanList || [];
  },

  getPaketByKode(kode) {
    return this.data?.paket.find((item) => item.kode === kode);
  },

  searchTracking(query) {
    const tracking = this.data?.tracking || {};
    const results = {};

    for (const [doNumber, doData] of Object.entries(tracking)) {
      if (doNumber.toLowerCase().includes(query.toLowerCase()) || doData.nim.includes(query) || doData.nama.toLowerCase().includes(query.toLowerCase())) {
        results[doNumber] = doData;
      }
    }

    return results;
  },

  getTrackingByDO(doNumber) {
    return this.data?.tracking[doNumber] || null;
  },

  getTrackingByNIM(nim) {
    const tracking = this.data?.tracking || {};
    for (const [doNumber, doData] of Object.entries(tracking)) {
      if (doData.nim === nim) {
        return { [doNumber]: doData };
      }
    }
    return null;
  },

  generateNextDONumber() {
    const tracking = this.data?.tracking || {};
    const year = new Date().getFullYear();

    let maxSeq = 0;
    for (const doNumber of Object.keys(tracking)) {
      const match = doNumber.match(/DO(\d{4})-(\d+)/);
      if (match && parseInt(match[1]) === year) {
        const seq = parseInt(match[2]);
        if (seq > maxSeq) maxSeq = seq;
      }
    }

    const nextSeq = (maxSeq + 1).toString().padStart(4, "0");
    return `DO${year}-${nextSeq}`;
  },

  addTracking(doNumber, trackingData) {
    if (!this.data.tracking) this.data.tracking = {};
    this.data.tracking[doNumber] = trackingData;
    return trackingData;
  },

  addJourneyEntry(doNumber, journeyEntry) {
    if (this.data.tracking[doNumber]) {
      this.data.tracking[doNumber].perjalanan.push(journeyEntry);
      return this.data.tracking[doNumber];
    }
    return null;
  },

  updateTrackingStatus(doNumber, status) {
    if (this.data.tracking[doNumber]) {
      this.data.tracking[doNumber].status = status;
      return this.data.tracking[doNumber];
    }
    return null;
  },
};
