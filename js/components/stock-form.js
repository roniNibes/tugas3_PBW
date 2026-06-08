// Stock Form Component
Vue.component("stock-form", {
  props: {
    formData: Object,
    errors: Object,
    upbjjList: Array,
    kategoriList: Array,
    availableKategori: Array,
  },
  computed: {
    isEditMode() {
      return this.formData && this.formData.kode && this.formData.id !== "new";
    },
    formTitle() {
      return this.isEditMode ? "Edit Bahan Ajar" : "Tambah Bahan Ajar Baru";
    },
  },
  methods: {
    handleKeydown(event) {
      if (event.key === "Enter") {
        this.$emit("save");
      }
    },
  },
  template: `
        <form @keydown="handleKeydown">
            <div class="form-group">
                <label>Kode MK *</label>
                <input 
                    type="text" 
                    v-model="formData.kode"
                    
                    placeholder="Contoh: EKMA4116"
                    required
                >
                <span class="error-text" v-if="errors.kode">{{ errors.kode }}</span>
            </div>

            <div class="form-group">
                <label>Judul Mata Kuliah *</label>
                <input 
                    type="text" 
                    v-model="formData.judul"
                    placeholder="Contoh: Pengantar Manajemen"
                    required
                >
                <span class="error-text" v-if="errors.judul">{{ errors.judul }}</span>
            </div>

            <div class="form-group">
                <label>Kategori *</label>
                <select v-model="formData.kategori" required>
                    <option value="">Pilih Kategori</option>
                    <option v-for="kat in kategoriList" :key="kat" :value="kat">
                        {{ kat }}
                    </option>
                </select>
            </div>

            <div class="form-group">
                <label>UT-Daerah *</label>
                <select v-model="formData.upbjj" required>
                    <option value="">Pilih UPBJJ</option>
                    <option v-for="upbjj in upbjjList" :key="upbjj" :value="upbjj">
                        {{ upbjj }}
                    </option>
                </select>
            </div>

            <div class="form-group">
                <label>Lokasi Rak *</label>
                <input 
                    type="text" 
                    v-model="formData.lokasiRak"
                    placeholder="Contoh: R1-A3"
                    required
                >
            </div>

            <div class="form-group">
                <label>Harga (Rp) *</label>
                <input 
                    type="number" 
                    v-model.number="formData.harga"
                    min="0"
                    required
                >
            </div>

            <div class="form-group">
                <label>Jumlah Stok (buah) *</label>
                <input 
                    type="number" 
                    v-model.number="formData.qty"
                    min="0"
                    required
                >
            </div>

            <div class="form-group">
                <label>Safety Stock (buah) *</label>
                <input 
                    type="number" 
                    v-model.number="formData.safety"
                    min="0"
                    required
                >
            </div>

            <div class="form-group">
                <label>Catatan (HTML)</label>
                <textarea 
                    v-model="formData.catatanHTML"
                    placeholder="Bisa menggunakan tag HTML: &lt;em&gt;, &lt;strong&gt;, &lt;u&gt;"
                ></textarea>
            </div>

            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" @click="$emit('cancel')">
                    Batal
                </button>
                <button type="button" class="btn btn-primary" @click="$emit('save')">
                    {{ isEditMode ? 'Update' : 'Simpan' }}
                </button>
            </div>
        </form>
    `,
});
