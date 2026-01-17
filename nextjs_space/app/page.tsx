import Link from 'next/link';
import { Package, ShoppingCart, Users, BarChart3, Shield, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="sap-header text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8" />
              <span className="text-xl font-bold">MotoParça B2B</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/giris"
                className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="px-4 py-2 bg-white text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors"
              >
                Kayıt Ol
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Motorsiklet Parçaları için
            <span className="text-blue-600"> B2B Sipariş Portalı</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            SAP S/4HANA entegrasyonu ile güçlendirilmiş, bayiler için özel olarak tasarlanmış
            sipariş yönetim sistemi.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/giris"
              className="px-8 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-medium text-lg transition-colors"
            >
              Bayi Girişi
            </Link>
            <Link
              href="/kayit"
              className="px-8 py-3 border-2 border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg font-medium text-lg transition-colors"
            >
              Bayi Kaydı
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Portal Özellikleri
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: ShoppingCart,
              title: 'Kolay Sipariş',
              description: 'Hızlı ürün arama, sepet yönetimi ve tek tıkla sipariş oluşturma',
            },
            {
              icon: Package,
              title: 'Ürün Kataloğu',
              description: 'Geniş motorsiklet parça yelpazesi, detaylı ürün bilgileri ve stok durumu',
            },
            {
              icon: BarChart3,
              title: 'Sipariş Takibi',
              description: 'Canlı sipariş durumu, kargo takibi ve geçmiş sipariş sorgulama',
            },
            {
              icon: Users,
              title: 'Bayi Yönetimi',
              description: 'Özel bayi fiyatları, kredi limiti ve ödeme vadesi yönetimi',
            },
            {
              icon: Shield,
              title: 'Güvenli Altyapı',
              description: 'Endüstriyel seviye güvenlik ve veri koruma standartları',
            },
            {
              icon: Zap,
              title: 'SAP Entegrasyonu',
              description: 'SAP S/4HANA ile gerçek zamanlı stok ve sipariş senkronizasyonu',
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="sap-card p-6 hover:border-blue-200"
            >
              <feature.icon className="w-12 h-12 text-blue-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SAP Integration Banner */}
      <section className="bg-blue-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">SAP S/4HANA Entegrasyonu</h2>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            MM (Malzeme Yönetimi), SD (Satış ve Dağıtım), FI (Finansal Muhasebe) modülleri ile
            tam entegrasyon desteği.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="w-6 h-6" />
              <span className="font-semibold text-white">MotoParça B2B Portal</span>
            </div>
            <p className="text-sm">© 2026 Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
