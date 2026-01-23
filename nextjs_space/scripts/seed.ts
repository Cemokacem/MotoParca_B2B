import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const productImages = {
  piston: 'https://media.istockphoto.com/id/875351780/tr/foto%C4%9Fraf/3d-render-v4-motor-piston-ve-beyaz-arka-plan-%C3%BCzerinde-izole-cog-pistonlar-ve-krank-mili.jpg?s=612x612&w=0&k=20&c=FNSozuhksv3JZLnllnJziQ7DVfL9Sjo93StsysRdY7c=',
  frenDiski: 'https://m.media-amazon.com/images/I/71RSAnq0j8L.jpg',
  zincir: 'https://m.media-amazon.com/images/I/71BY3-NoSIL.jpg',
  buji: 'https://png.pngtree.com/png-vector/20251203/ourlarge/pngtree-glowing-spark-plug-with-orange-light-on-white-background-png-image_18102681.webp',
  havaFiltresi: 'https://m.media-amazon.com/images/I/715VaZ84QHL._UF350,350_QL80_.jpg',
  yagFiltresi: 'https://m.media-amazon.com/images/I/61aPdUdi6FL.jpg',
  debriyaj: 'https://www.yantur.com.tr/image/cache/catalog/product/6474b86f8e5ee_b40eb223b9a6488abe5137070bcb4335-1000x1000.jpg',
  frenBalata: 'https://png.pngtree.com/png-vector/20251203/ourlarge/pngtree-close-up-of-a-brake-pad-with-white-background-png-image_18102629.webp',
  aku: 'https://productimages.hepsiburada.net/s/49/375-375/11008297369650.jpg',
  far: 'https://png.pngtree.com/recommend-works/png-clipart/20251012/ourlarge/pngtree-motorcycle-headlights-png-image_17554850.webp',
  ayna: 'https://png.pngtree.com/png-vector/20251203/ourlarge/pngtree-motorcycle-side-mirror-with-adjustable-arm-and-black-housing-png-image_18102372.webp',
  egzoz: 'https://m.media-amazon.com/images/I/517SAj+AZIL.jpg',
  lastik: 'https://cdn.cimri.io/image/1200x1200/anlas-9090-12-44j-tl-mb-80-motosiklet-lastigi_228728967.jpg',
  amortisor: 'https://m.media-amazon.com/images/I/61t91RN40SL.jpg',
  karburator: 'https://png.pngtree.com/png-vector/20251203/ourlarge/pngtree-detailed-carburetor-with-brass-fittings-and-black-knob-png-image_18102549.webp',
  elcik: 'https://www.alimmotor.com/image/cache/catalog/a_2021/elcik-motor-2t-av44-av47-beyaz-10146-500x500.JPG',
  motorYagi: 'https://png.pngtree.com/png-clipart/20220124/ourlarge/pngtree-plastic-bottled-oil-gasoline-png-image_4256450.png',
  sele: 'https://m.media-amazon.com/images/I/61Di4czQMKL.jpg',
  yakitPompasi: 'https://m.media-amazon.com/images/I/71Gt694KUpL._AC_UF350,350_QL80_.jpg',
  radyator: 'https://png.pngtree.com/png-vector/20251231/ourlarge/pngtree-high-performance-car-radiator-with-fan-png-image_18382198.webp',
  cdi: 'https://image.made-in-china.com/202f0j00opORvCAhrtcM/Genuine-Motorcycle-Parts-ECU-Unit-Igniter-Cdi-for-Honda-38770-Kzv-T02.webp',
  stator: 'https://image.made-in-china.com/202f0j00LphoObjaggqR/Motorcycle-Parts-Stator-Lamination-Magneto-Stator-Coil-Motorcycle.webp',
  krankMili: 'https://media.istockphoto.com/id/875351804/tr/foto%C4%9Fraf/3d-render-v4-motor-piston-ve-beyaz-arka-plan-%C3%BCzerinde-izole-cog-pistonlar-ve-krank-mili.jpg?s=612x612&w=0&k=20&c=B03cxI-G6HFOIwHtA3U7qeK-lmjFclnfU8NUVoCloM0=',
  eksantrik: 'https://m.media-amazon.com/images/I/612U4OnYMlL.jpg',
  supap: 'https://image.made-in-china.com/202f0j00obBhvFCEymGn/CD70-CD110-Motorcycle-Engine-Parts-Motorcycle-Valve-Inlet-Exhaust-Set.webp',
};

async function main() {
  console.log('Seeding database...');

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({ where: { slug: 'motor-parcalari' }, update: {}, create: { name: 'Motor Parçaları', slug: 'motor-parcalari', icon: 'Cog', sortOrder: 1, sapMaterialGroup: 'M001' } }),
    prisma.category.upsert({ where: { slug: 'fren-sistemleri' }, update: {}, create: { name: 'Fren Sistemleri', slug: 'fren-sistemleri', icon: 'CircleDot', sortOrder: 2, sapMaterialGroup: 'M002' } }),
    prisma.category.upsert({ where: { slug: 'elektrik-parcalari' }, update: {}, create: { name: 'Elektrik Parçaları', slug: 'elektrik-parcalari', icon: 'Zap', sortOrder: 3, sapMaterialGroup: 'M003' } }),
    prisma.category.upsert({ where: { slug: 'govde-parcalari' }, update: {}, create: { name: 'Gövde Parçaları', slug: 'govde-parcalari', icon: 'Car', sortOrder: 4, sapMaterialGroup: 'M004' } }),
    prisma.category.upsert({ where: { slug: 'sarf-malzemeleri' }, update: {}, create: { name: 'Sarf Malzemeleri', slug: 'sarf-malzemeleri', icon: 'Package', sortOrder: 5, sapMaterialGroup: 'M005' } }),
    prisma.category.upsert({ where: { slug: 'suspansiyon' }, update: {}, create: { name: 'Süspensiyon', slug: 'suspansiyon', icon: 'ArrowUpDown', sortOrder: 6, sapMaterialGroup: 'M006' } }),
  ]);

  console.log('Categories created');

  // Create products
  const productsData = [
    { sku: 'MP-001', name: 'Piston Seti 150cc', catIdx: 0, listPrice: 850, dealerPrice: 680, stock: 45, img: productImages.piston },
    { sku: 'MP-002', name: 'Krank Mili Komple', catIdx: 0, listPrice: 2200, dealerPrice: 1760, stock: 12, img: productImages.krankMili },
    { sku: 'MP-003', name: 'Eksantrik Mili', catIdx: 0, listPrice: 980, dealerPrice: 784, stock: 28, img: productImages.eksantrik },
    { sku: 'MP-004', name: 'Supap Takımı', catIdx: 0, listPrice: 420, dealerPrice: 336, stock: 65, img: productImages.supap },
    { sku: 'MP-005', name: 'Karbüratör Komple', catIdx: 0, listPrice: 1450, dealerPrice: 1160, stock: 18, img: productImages.karburator },
    { sku: 'FS-001', name: 'Ön Fren Diski', catIdx: 1, listPrice: 580, dealerPrice: 464, stock: 42, img: productImages.frenDiski },
    { sku: 'FS-002', name: 'Ön Fren Balatası', catIdx: 1, listPrice: 180, dealerPrice: 144, stock: 120, img: productImages.frenBalata },
    { sku: 'FS-003', name: 'Arka Fren Balatası', catIdx: 1, listPrice: 150, dealerPrice: 120, stock: 95, img: productImages.frenBalata },
    { sku: 'FS-004', name: 'Debriyaj Balata Seti', catIdx: 1, listPrice: 380, dealerPrice: 304, stock: 55, img: productImages.debriyaj },
    { sku: 'EP-001', name: 'Far Komple LED', catIdx: 2, listPrice: 890, dealerPrice: 712, stock: 25, img: productImages.far },
    { sku: 'EP-002', name: 'CDI Ünitesi', catIdx: 2, listPrice: 650, dealerPrice: 520, stock: 30, img: productImages.cdi },
    { sku: 'EP-003', name: 'Statör Bobini', catIdx: 2, listPrice: 780, dealerPrice: 624, stock: 22, img: productImages.stator },
    { sku: 'EP-004', name: 'Akü 12V 9Ah', catIdx: 2, listPrice: 720, dealerPrice: 576, stock: 38, img: productImages.aku },
    { sku: 'EP-005', name: 'Buji NGK', catIdx: 2, listPrice: 85, dealerPrice: 68, stock: 200, img: productImages.buji },
    { sku: 'GP-001', name: 'Ayna Seti', catIdx: 3, listPrice: 280, dealerPrice: 224, stock: 75, img: productImages.ayna },
    { sku: 'GP-002', name: 'Sele Komple', catIdx: 3, listPrice: 950, dealerPrice: 760, stock: 15, img: productImages.sele },
    { sku: 'GP-003', name: 'Egzoz Komple', catIdx: 3, listPrice: 1850, dealerPrice: 1480, stock: 8, img: productImages.egzoz },
    { sku: 'GP-004', name: 'Elcik Takımı', catIdx: 3, listPrice: 120, dealerPrice: 96, stock: 150, img: productImages.elcik },
    { sku: 'SM-001', name: 'Hava Filtresi', catIdx: 4, listPrice: 95, dealerPrice: 76, stock: 180, img: productImages.havaFiltresi },
    { sku: 'SM-002', name: 'Yağ Filtresi', catIdx: 4, listPrice: 65, dealerPrice: 52, stock: 220, img: productImages.yagFiltresi },
    { sku: 'SM-003', name: 'Motor Yağı 1L', catIdx: 4, listPrice: 180, dealerPrice: 144, stock: 300, img: productImages.motorYagi },
    { sku: 'SM-004', name: 'Zincir Seti', catIdx: 4, listPrice: 480, dealerPrice: 384, stock: 45, img: productImages.zincir },
    { sku: 'SM-005', name: 'Lastik 90/90-12', catIdx: 4, listPrice: 420, dealerPrice: 336, stock: 60, img: productImages.lastik },
    { sku: 'SS-001', name: 'Ön Amortisör Takım', catIdx: 5, listPrice: 1650, dealerPrice: 1320, stock: 14, img: productImages.amortisor },
    { sku: 'SS-002', name: 'Arka Amortisör', catIdx: 5, listPrice: 780, dealerPrice: 624, stock: 20, img: productImages.amortisor },
    { sku: 'EP-006', name: 'Yakıt Pompası', catIdx: 2, listPrice: 550, dealerPrice: 440, stock: 25, img: productImages.yakitPompasi },
    { sku: 'MP-006', name: 'Radyatör Komple', catIdx: 0, listPrice: 1250, dealerPrice: 1000, stock: 10, img: productImages.radyator },
  ];

  for (const p of productsData) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        sku: p.sku,
        name: p.name,
        categoryId: categories[p.catIdx].id,
        listPrice: p.listPrice,
        dealerPrice: p.dealerPrice,
        stockQuantity: p.stock,
        imageUrl: p.img,
        sapMaterialNo: `MAT-${p.sku}`,
        brand: 'MotoParça',
      },
    });
  }

  console.log('Products created');

  // Create admin user
  const adminPassword = await bcrypt.hash('johndoe123', 12);
  await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: { email: 'john@doe.com', password: adminPassword, name: 'Admin User', role: 'ADMIN' },
  });

  // Create admin@example.com for demo
  const adminDemo = await bcrypt.hash('demo123', 12);
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { email: 'admin@example.com', password: adminDemo, name: 'Demo Admin', role: 'ADMIN' },
  });

  // Create dealer users
  const dealerPassword = await bcrypt.hash('demo123', 12);
  const dealers = [
    { email: 'bayi@example.com', name: 'Ahmet Yılmaz', company: 'Yılmaz Motorsiklet', taxId: '1234567890', discount: 10 },
    { email: 'bayi2@example.com', name: 'Mehmet Demir', company: 'Demir Motor', taxId: '0987654321', discount: 12 },
    { email: 'bayi3@example.com', name: 'Ayşe Kaya', company: 'Kaya Motosiklet', taxId: '5678901234', discount: 8 },
  ];

  for (const d of dealers) {
    const user = await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: { email: d.email, password: dealerPassword, name: d.name, role: 'DEALER' },
    });

    await prisma.dealer.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        companyName: d.company,
        taxId: d.taxId,
        taxOffice: 'İstanbul VD',
        phone: '0212 555 00 00',
        discountRate: d.discount,
        paymentTerms: '30',
        isActive: true,
        addresses: {
          create: {
            title: 'Merkez',
            street: 'Sanayi Mahallesi, Üretici Sokak No: 15',
            district: 'Kartal',
            city: 'İstanbul',
            postalCode: '34880',
            contactPerson: d.name,
            contactPhone: '0532 555 00 00',
            isDefault: true,
          },
        },
      },
    });
  }

  console.log('Users and dealers created');

  // Create sample orders
  const products = await prisma.product.findMany({ take: 10 });
  const dealerUsers = await prisma.user.findMany({ where: { role: 'DEALER' }, include: { dealer: { include: { addresses: true } } } });

  const statuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] as const;

  for (let i = 0; i < 15; i++) {
    const user = dealerUsers[i % dealerUsers.length];
    const address = user.dealer?.addresses?.[0];
    const orderProducts = products.slice(0, 2 + (i % 3));
    const discount = Number(user.dealer?.discountRate ?? 0) / 100;

    let subtotal = 0;
    const items = orderProducts.map((p, idx) => {
      const qty = 1 + (idx % 3);
      const price = Number(p.dealerPrice);
      const total = price * qty * (1 - discount);
      subtotal += price * qty;
      return { productId: p.id, quantity: qty, unitPrice: price, discountRate: discount * 100, totalPrice: total };
    });

    const discountAmount = subtotal * discount;
    const taxAmount = (subtotal - discountAmount) * 0.2;
    const totalAmount = subtotal - discountAmount + taxAmount;

    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - Math.floor(Math.random() * 30));

    await prisma.order.create({
      data: {
        orderNumber: `SIP${String(2601).padStart(2, '0')}${String(i + 1).padStart(4, '0')}`,
        userId: user.id,
        addressId: address?.id ?? null,
        status: statuses[i % statuses.length],
        subtotal,
        discountAmount,
        taxAmount,
        totalAmount,
        customerNote: i % 3 === 0 ? 'Acil teslimat istiyorum' : null,
        createdAt: orderDate,
        items: { create: items },
      },
    });
  }

  console.log('Orders created');

  // ============================================
  // CRM VERİLERİ (Bitrix24 Benzeri)
  // ============================================

  // Müşteri Adayları (Leads)
  const leadsData = [
    { name: 'Ali Özkan', email: 'ali.ozkan@motorcu.com', phone: '0535 111 22 33', company: 'Özkan Motor', source: 'WEBSITE', status: 'NEW', budget: 50000, probability: 20 },
    { name: 'Fatma Yıldız', email: 'fatma@yildizcycles.com', phone: '0536 222 33 44', company: 'Yıldız Cycles', source: 'TRADE_SHOW', status: 'CONTACTED', budget: 120000, probability: 40 },
    { name: 'Can Aydın', email: 'can.aydin@motoshop.com', phone: '0537 333 44 55', company: 'MotoShop', source: 'REFERRAL', status: 'QUALIFIED', budget: 75000, probability: 60 },
    { name: 'Zeynep Kara', email: 'zeynep@karamotor.com', phone: '0538 444 55 66', company: 'Kara Motor', source: 'PHONE', status: 'PROPOSAL', budget: 200000, probability: 70 },
    { name: 'Emre Çelik', email: 'emre@celikmoto.com', phone: '0539 555 66 77', company: 'Çelik Moto', source: 'SOCIAL_MEDIA', status: 'NEGOTIATION', budget: 90000, probability: 85 },
    { name: 'Selin Arslan', email: 'selin@arslanmotor.com', phone: '0530 666 77 88', company: 'Arslan Motor', source: 'EMAIL', status: 'WON', budget: 150000, probability: 100 },
    { name: 'Burak Koç', email: 'burak@kocmoto.com', phone: '0531 777 88 99', company: 'Koç Moto', source: 'COLD_CALL', status: 'LOST', budget: 60000, probability: 0 },
  ];

  for (const l of leadsData) {
    await prisma.lead.upsert({
      where: { id: `lead-${l.email}` },
      update: {},
      create: {
        name: l.name,
        email: l.email,
        phone: l.phone,
        company: l.company,
        source: l.source as any,
        status: l.status as any,
        budget: l.budget,
        probability: l.probability,
        notes: `${l.company} firmasından potansiyel bayi adayı.`,
      },
    });
  }

  console.log('Leads created');

  // Anlaşmalar (Deals)
  const leads = await prisma.lead.findMany({ take: 5 });
  const dealStages = ['INITIAL_CONTACT', 'QUALIFICATION', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON'] as const;

  for (let i = 0; i < leads.length; i++) {
    const lead = leads[i];
    await prisma.deal.create({
      data: {
        title: `${lead.company} - Bayilik Anlaşması`,
        leadId: lead.id,
        stage: dealStages[i % dealStages.length],
        amount: Number(lead.budget ?? 50000),
        probability: lead.probability,
        expectedCloseDate: new Date(Date.now() + (i + 1) * 7 * 24 * 60 * 60 * 1000),
        notes: `${lead.name} ile bayilik görüşmesi devam ediyor.`,
      },
    });
  }

  console.log('Deals created');

  // ============================================
  // GÖREVLER (Bitrix24 Benzeri)
  // ============================================

  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  const tasksData = [
    { title: 'Yeni bayi başvurularını incele', description: 'Bu hafta gelen 5 yeni bayi başvurusunu değerlendir.', status: 'TODO', priority: 'HIGH', dueDate: 1 },
    { title: 'Stok sayımı planla', description: 'Aylık stok sayımı için ekip organize et.', status: 'TODO', priority: 'MEDIUM', dueDate: 3 },
    { title: 'Fatma Yıldız ile görüşme', description: 'Yıldız Cycles bayilik teklifi için telefon görüşmesi.', status: 'IN_PROGRESS', priority: 'HIGH', dueDate: 0 },
    { title: 'Fiyat listesi güncelle', description: '2026 Q1 için bayi fiyat listesini hazırla.', status: 'IN_PROGRESS', priority: 'URGENT', dueDate: 2 },
    { title: 'Kargo anlaşması yenile', description: 'MNG Kargo ile yıllık anlaşmayı yenile.', status: 'REVIEW', priority: 'MEDIUM', dueDate: 5 },
    { title: 'Web sitesi güncellemesi', description: 'Yeni ürünleri kataloga ekle.', status: 'DONE', priority: 'LOW', dueDate: -2 },
    { title: 'Bayi eğitimi organize et', description: 'Online bayi eğitimi için webinar planla.', status: 'TODO', priority: 'MEDIUM', dueDate: 7 },
    { title: 'Tahsilat takibi', description: 'Vadesi geçmiş faturaları takip et.', status: 'IN_PROGRESS', priority: 'URGENT', dueDate: 0 },
  ];

  for (const t of tasksData) {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + t.dueDate);

    await prisma.task.create({
      data: {
        title: t.title,
        description: t.description,
        status: t.status as any,
        priority: t.priority as any,
        dueDate,
        createdBy: adminUser?.id ?? 'system',
        assignedTo: adminUser?.id,
        completedAt: t.status === 'DONE' ? new Date() : null,
      },
    });
  }

  console.log('Tasks created');

  // ============================================
  // MESAJ ŞABLONLARI (Brevo Benzeri)
  // ============================================

  const templatesData = [
    { name: 'Sipariş Onayı', type: 'EMAIL', subject: 'Siparişiniz Onaylandı - #{{orderNumber}}', content: 'Sayın {{name}},\n\n{{orderNumber}} numaralı siparişiniz onaylanmıştır.\n\nSipariş Tutarı: {{amount}} TL\n\nSaygılarımızla,\nMotoParça B2B' },
    { name: 'Kargoya Verildi', type: 'EMAIL', subject: 'Siparişiniz Kargoya Verildi', content: 'Sayın {{name}},\n\n{{orderNumber}} numaralı siparişiniz kargoya verilmiştir.\n\nKargo Takip No: {{trackingNumber}}\n\nSaygılarımızla,\nMotoParça B2B' },
    { name: 'Hoş Geldiniz', type: 'EMAIL', subject: 'MotoParça B2B\'ye Hoş Geldiniz', content: 'Sayın {{name}},\n\n{{company}} olarak bayi ailemize hoş geldiniz!\n\nHesabınız aktif edilmiştir. Hemen sipariş vermeye başlayabilirsiniz.\n\nSaygılarımızla,\nMotoParça B2B' },
    { name: 'Ödeme Hatırlatma', type: 'EMAIL', subject: 'Ödeme Hatırlatması', content: 'Sayın {{name}},\n\n{{invoiceNumber}} numaralı faturanızın ödeme vadesi {{dueDate}} tarihinde dolmaktadır.\n\nToplam Tutar: {{amount}} TL\n\nSaygılarımızla,\nMotoParça B2B' },
    { name: 'Sipariş Onayı SMS', type: 'SMS', subject: null, content: 'MotoParça: {{orderNumber}} no\'lu siparişiniz onaylandı. Tutar: {{amount}} TL' },
    { name: 'Kargo Bildirimi SMS', type: 'SMS', subject: null, content: 'MotoParça: Siparişiniz kargoya verildi. Takip No: {{trackingNumber}}' },
    { name: 'Sipariş WhatsApp', type: 'WHATSAPP', subject: null, content: 'Merhaba {{name}}! 🏍️\n\nSiparişiniz onaylandı ✅\n📦 Sipariş No: {{orderNumber}}\n💰 Tutar: {{amount}} TL\n\nTeşekkürler! 🙏' },
    { name: 'Yeni Lead Bildirimi', type: 'INTERNAL', subject: 'Yeni Müşteri Adayı', content: 'Yeni müşteri adayı: {{name}} ({{company}})\nİletişim: {{email}} / {{phone}}' },
  ];

  for (const t of templatesData) {
    await prisma.messageTemplate.create({
      data: {
        name: t.name,
        type: t.type as any,
        subject: t.subject,
        content: t.content,
      },
    });
  }

  console.log('Message templates created');

  // Örnek Mesajlar
  const templates = await prisma.messageTemplate.findMany();
  const emailTemplate = templates.find(t => t.type === 'EMAIL');

  for (const dealer of dealerUsers.slice(0, 3)) {
    await prisma.message.create({
      data: {
        templateId: emailTemplate?.id,
        type: 'EMAIL',
        direction: 'OUTBOUND',
        recipientType: 'DEALER',
        recipientId: dealer.id,
        recipientEmail: dealer.email,
        subject: 'Siparişiniz Onaylandı',
        content: `Sayın ${dealer.name},\n\nSiparişiniz onaylanmıştır.\n\nSaygılarımızla,\nMotoParça B2B`,
        status: 'DELIVERED',
        sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 60000),
      },
    });
  }

  console.log('Messages created');

  // ============================================
  // OTOMASYON KURALLARI (Brevo + Bitrix24)
  // ============================================

  const automationsData = [
    { name: 'Yeni Sipariş Bildirimi', trigger: 'NEW_ORDER', action: 'SEND_EMAIL', description: 'Yeni sipariş geldiğinde müşteriye e-posta gönder' },
    { name: 'Kargo Bildirimi', trigger: 'ORDER_STATUS_CHANGE', action: 'SEND_SMS', description: 'Sipariş kargoya verildiğinde SMS gönder' },
    { name: 'Yeni Lead Görevi', trigger: 'NEW_LEAD', action: 'CREATE_TASK', description: 'Yeni lead geldiğinde takip görevi oluştur' },
    { name: 'Anlaşma Aşama Bildirimi', trigger: 'DEAL_STAGE_CHANGE', action: 'NOTIFY_ADMIN', description: 'Anlaşma aşaması değiştiğinde admin\'e bildir' },
    { name: 'Ödeme Gecikme Uyarısı', trigger: 'PAYMENT_OVERDUE', action: 'SEND_EMAIL', description: 'Ödeme geciktiğinde hatırlatma e-postası gönder' },
  ];

  for (const a of automationsData) {
    await prisma.automation.create({
      data: {
        name: a.name,
        description: a.description,
        trigger: a.trigger as any,
        action: a.action as any,
        isActive: true,
      },
    });
  }

  console.log('Automations created');

  // ============================================
  // AKTİVİTE KAYITLARI
  // ============================================

  const allLeads = await prisma.lead.findMany({ take: 3 });
  const allDeals = await prisma.deal.findMany({ take: 3 });

  for (const lead of allLeads) {
    await prisma.activity.createMany({
      data: [
        { type: 'NOTE', description: `${lead.name} ile ilk görüşme yapıldı.`, leadId: lead.id, createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
        { type: 'EMAIL_SENT', description: `${lead.email} adresine bilgilendirme e-postası gönderildi.`, leadId: lead.id, createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
        { type: 'CALL_MADE', description: `${lead.phone} numarası arandı, görüşme gerçekleşti.`, leadId: lead.id, createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
      ],
    });
  }

  for (const deal of allDeals) {
    await prisma.activity.createMany({
      data: [
        { type: 'DEAL_CREATED', description: `"${deal.title}" anlaşması oluşturuldu.`, dealId: deal.id, createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
        { type: 'STATUS_CHANGE', description: `Anlaşma durumu güncellendi: ${deal.stage}`, dealId: deal.id, createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
      ],
    });
  }

  console.log('Activities created');
  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
