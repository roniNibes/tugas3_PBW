// Stock Table Component
Vue.component("stock-table", {
  props: {
    items: Array,
    loading: Boolean,
  },
  methods: {
    formatCurrency(amount) {
      return "Rp " + amount.toLocaleString("id-ID");
    },
    formatQuantity(qty) {
      return qty + " buah";
    },
    handleEdit(item) {
      this.$emit("edit", item);
    },
    handleDelete(item) {
      if (confirm(`Yakin ingin menghapus "${item.judul}"?`)) {
        this.$emit("delete", item.kode);
      }
    },
  },
  template: `
        <div>
            <div v-if="loading" class="loading">
                ⏳ Memuat data...
            </div>

            <div v-else-if="items.length === 0" class="empty-state">
                <div class="empty-state-icon">📭</div>
                <h3>Tidak ada data</h3>
                <p>Tidak ada stok bahan ajar yang sesuai dengan filter</p>
            </div>

            <table v-else class="table">
                <thead>
                    <tr>
                        <th>Kode MK</th>
                        <th>Judul</th>
                        <th>Kategori</th>
                        <th>UPBJJ</th>
                        <th>Lokasi Rak</th>
                        <th>Harga</th>
                        <th>Stok</th>
                        <th>Safety</th>
                        <th>Status</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="item in items" :key="item.kode">
                        <td><strong>{{ item.kode }}</strong></td>
                        <td>{{ item.judul }}</td>
                        <td>{{ item.kategori }}</td>
                        <td>{{ item.upbjj }}</td>
                        <td>{{ item.lokasiRak }}</td>
                        <td>{{ formatCurrency(item.harga) }}</td>
                        <td>{{ formatQuantity(item.qty) }}</td>
                        <td>{{ formatQuantity(item.safety) }}</td>
                        <td>
                            <status-badge :item="item"></status-badge>
                        </td>
                        <td>
                            <button class="btn btn-small btn-primary" @click="handleEdit(item)">
                                Edit
                            </button>
                            <button class="btn btn-small btn-danger" @click="handleDelete(item)">
                                Hapus
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    `,
});
