// Stock Filter Component
Vue.component("stock-filter", {
  props: {
    upbjjList: Array,
    kategoriList: Array,
    availableKategori: Array,
  },
  data() {
    return {
      filterUPBJJ: "",
      filterKategori: "",
      sortBy: "",
      showReorderOnly: false,
    };
  },
  watch: {
    filterUPBJJ() {
      this.filterKategori = ""; // Reset kategori saat UPBJJ berubah
      this.emitChanges();
    },
    filterKategori() {
      this.emitChanges();
    },
    sortBy() {
      this.emitChanges();
    },
    showReorderOnly() {
      this.emitChanges();
    },
  },
  methods: {
    emitChanges() {
      this.$emit("filter-change", {
        upbjj: this.filterUPBJJ,
        kategori: this.filterKategori,
        reorderOnly: this.showReorderOnly,
      });
    },
    handleSortChange(event) {
      this.$emit("sort-change", event.target.value);
    },
    handleResetFilters() {
      this.filterUPBJJ = "";
      this.filterKategori = "";
      this.sortBy = "";
      this.showReorderOnly = false;
      this.$emit("reset-filters");
    },
  },
  template: `
        <div class="filter-section">
            <h3>🔍 Filter & Pengurutan Data</h3>
            
            <div class="filter-row">
                <div class="form-group">
                    <label>UT-Daerah</label>
                    <select v-model="filterUPBJJ">
                        <option value="">Semua UPBJJ</option>
                        <option v-for="upbjj in upbjjList" :key="upbjj" :value="upbjj">
                            {{ upbjj }}
                        </option>
                    </select>
                </div>

                <div class="form-group" v-if="filterUPBJJ">
                    <label>Kategori Mata Kuliah</label>
                    <select v-model="filterKategori">
                        <option value="">Semua Kategori</option>
                        <option v-for="kat in availableKategori" :key="kat" :value="kat">
                            {{ kat }}
                        </option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Urutkan Berdasarkan</label>
                    <select @change="handleSortChange">
                        <option value="">Tanpa Urutan</option>
                        <option value="judul">Judul (A-Z)</option>
                        <option value="judul-desc">Judul (Z-A)</option>
                        <option value="qty">Stok (Rendah-Tinggi)</option>
                        <option value="qty-desc">Stok (Tinggi-Rendah)</option>
                        <option value="harga">Harga (Murah-Mahal)</option>
                        <option value="harga-desc">Harga (Mahal-Murah)</option>
                    </select>
                </div>
            </div>

            <div class="checkbox-group">
                <input 
                    type="checkbox" 
                    id="reorderAlert" 
                    v-model="showReorderOnly"
                >
                <label for="reorderAlert">
                    Tampilkan hanya item yang perlu re-order (Stok &lt; Safety atau Stok = 0)
                </label>
            </div>

            <div style="margin-top: 15px;">
                <button class="btn btn-secondary" @click="handleResetFilters">
                    🔄 Reset Filter
                </button>
            </div>
        </div>
    `,
});
