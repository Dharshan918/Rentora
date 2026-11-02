package com.rentora.seeder;

import com.rentora.domain.*;
import com.rentora.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.*;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository imageRepository;
    private final ProductAvailabilityRepository availabilityRepository;
    private final com.rentora.repository.ProductVariantRepository variantRepository;
    private final com.rentora.repository.ProductPricingTierRepository pricingTierRepository;
    private final PasswordEncoder passwordEncoder;
    private final Path storageDirectory;

    public DataSeeder(
            UserRepository userRepository,
            UserAddressRepository addressRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            ProductImageRepository imageRepository,
            ProductAvailabilityRepository availabilityRepository,
            com.rentora.repository.ProductVariantRepository variantRepository,
            com.rentora.repository.ProductPricingTierRepository pricingTierRepository,
            PasswordEncoder passwordEncoder,
            @Value("${rentora.storage.local-dir:uploads/images}") String localDir) {
        this.userRepository = userRepository;
        this.addressRepository = addressRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.imageRepository = imageRepository;
        this.availabilityRepository = availabilityRepository;
        this.variantRepository = variantRepository;
        this.pricingTierRepository = pricingTierRepository;
        this.passwordEncoder = passwordEncoder;
        this.storageDirectory = Paths.get(localDir).toAbsolutePath().normalize();
    }

    @Override
    public void run(String... args) throws Exception {
        Files.createDirectories(this.storageDirectory);

        // 1. Seed Demo Users
        User renter = seedUserIfNotExists("renter@rentora.local", "Rahul Sharma (Demo Renter)", "RentoraPass123!",
                "+91 98765 43210", "ROLE_RENTER", "Indiranagar, 100ft Road", "Bengaluru", "Karnataka", "560038",
                new BigDecimal("12.9784"), new BigDecimal("77.6408"));

        User owner = seedUserIfNotExists("owner@rentora.local", "Priya Patel (Demo Owner)", "RentoraPass123!",
                "+91 98765 43211", "ROLE_RENTER,ROLE_OWNER", "Koramangala 4th Block", "Bengaluru", "Karnataka", "560034",
                new BigDecimal("12.9345"), new BigDecimal("77.6265"));

        User admin = seedUserIfNotExists("admin@rentora.local", "Vikram Singh (Demo Admin)", "RentoraAdmin123!",
                "+91 98765 43212", "ROLE_ADMIN,ROLE_RENTER,ROLE_OWNER", "MG Road, Central", "Bengaluru", "Karnataka", "560001",
                new BigDecimal("12.9716"), new BigDecimal("77.5946"));

        // 2. Seed Categories
        Map<String, Category> catMap = seedCategories();

        // 3. Seed 20 Demo Listings
        if (productRepository.count() == 0) {
            seedProducts(owner, catMap);
            log.info("20 Demo listings with images seeded successfully.");
        }
    }

    private User seedUserIfNotExists(String email, String name, String pass, String phone, String roles,
                                     String addr, String city, String state, String zip, BigDecimal lat, BigDecimal lng) {
        Optional<User> existing = userRepository.findByEmailIgnoreCase(email);
        if (existing.isPresent()) {
            return existing.get();
        }

        User u = new User(UUID.randomUUID(), name, email, passwordEncoder.encode(pass), phone, roles, "ACTIVE");
        User saved = userRepository.save(u);

        UserAddress address = new UserAddress(UUID.randomUUID(), saved, "Primary", addr, city, state, zip, lat, lng, true);
        addressRepository.save(address);

        return saved;
    }

    private Map<String, Category> seedCategories() {
        Map<String, Category> map = new HashMap<>();

        // Parent categories
        Category electronics = saveCatIfMissing("Electronics & Gadgets", "electronics", "Laptops, audio gear, projectors, and entertainment", "Laptop", null, 1);
        Category photo = saveCatIfMissing("Photography & Video", "photography", "Cameras, prime lenses, gimbals, lighting, and drones", "Camera", null, 2);
        Category tools = saveCatIfMissing("Power Tools & Hardware", "tools", "Drills, saws, pressure washers, and hand tools", "Wrench", null, 3);
        Category sports = saveCatIfMissing("Sports & Adventure", "sports", "Camping tents, trekking gear, bicycles, and fitness equipment", "Bike", null, 4);
        Category furniture = saveCatIfMissing("Furniture & Events", "furniture", "Chairs, folding tables, party speakers, and staging", "Sofa", null, 5);
        Category books = saveCatIfMissing("Books & Learning", "books", "Technical books, university textbooks, and bestsellers", "BookOpen", null, 6);
        Category appliances = saveCatIfMissing("Home Appliances", "appliances", "Vacuum cleaners, air purifiers, and kitchen appliances", "Home", null, 7);

        map.put("electronics", electronics);
        map.put("photography", photo);
        map.put("tools", tools);
        map.put("sports", sports);
        map.put("furniture", furniture);
        map.put("books", books);
        map.put("appliances", appliances);

        // Sub categories
        map.put("cameras", saveCatIfMissing("Cameras & Drones", "cameras", "DSLR, mirrorless, and drones", "Camera", photo, 1));
        map.put("lenses", saveCatIfMissing("Camera Lenses", "lenses", "Prime, zoom, and macro lenses", "Disc", photo, 2));
        map.put("audio", saveCatIfMissing("Audio & Speakers", "audio", "Headphones, wireless mics, and speakers", "Headphones", electronics, 1));
        map.put("projectors", saveCatIfMissing("Projectors & Screens", "projectors", "Home theater projectors", "Tv", electronics, 2));
        map.put("drills", saveCatIfMissing("Drills & Drivers", "drills", "Cordless hammer drills and drivers", "Wrench", tools, 1));
        map.put("saws", saveCatIfMissing("Power Saws", "saws", "Circular saws and jigsaws", "Scissors", tools, 2));
        map.put("camping", saveCatIfMissing("Camping & Hiking", "camping", "Tents, sleeping bags, and backpacks", "Tent", sports, 1));
        map.put("cycling", saveCatIfMissing("Bicycles & Cycling", "cycling", "Road bikes, mountain bikes, and helmets", "Bike", sports, 2));
        map.put("cleaning", saveCatIfMissing("Cleaning Gear", "cleaning", "Pressure washers and steam cleaners", "Sparkles", appliances, 1));

        // Additional 24+ Top Rented Categories (FR-39)
        saveCatIfMissing("Musical Instruments", "musical-instruments", "Guitars, keyboards, drums, violins and amplifiers", "Music", null, 8);
        saveCatIfMissing("Medical Equipments", "medical-equipments", "Wheelchairs, oxygen concentrators, hospital beds and monitors", "HeartPulse", null, 9);
        saveCatIfMissing("Laptops & Computers", "laptops-computers", "MacBooks, gaming laptops, monitors and workstations", "Laptop", null, 10);
        saveCatIfMissing("Fitness & Sports", "fitness-sports", "Treadmills, spin bikes, dumbbells and sports equipment", "Dumbbell", null, 11);
        saveCatIfMissing("Cameras & Lenses", "cameras-lenses", "DSLRs, mirrorless cameras, prime lenses, gimbals and lights", "Camera", null, 12);
        saveCatIfMissing("Kids Utilities & Toys", "kids-utilities-toys", "Strollers, car seats, battery cars and activity sets", "Baby", null, 13);
        saveCatIfMissing("Biking & Hiking Gears", "biking-hiking-gears", "Trek tents, rucksacks, GPS watches and mountain cycles", "Compass", null, 14);
        saveCatIfMissing("Drones", "drones", "4K aerial drones, FPV goggles, extra batteries and controllers", "Send", null, 15);
        saveCatIfMissing("Gaming Consoles", "gaming-consoles", "PlayStation 5, Xbox Series X, VR headsets and racing rigs", "Gamepad2", null, 16);
        saveCatIfMissing("Wedding & Events", "wedding-events", "Stage decor, backdrop lighting, shamiyana and chairs", "Sparkles", null, 17);
        saveCatIfMissing("Generators & Power", "generators-power", "Silent diesel generators, inverter batteries and portable power stations", "Zap", null, 18);
        saveCatIfMissing("Automobiles & Scooters", "automobiles-scooters", "Electric two-wheelers, road bikes, city scooters and cars", "Car", null, 19);
        saveCatIfMissing("Machines & Tools", "machines-tools", "Drills, polishers, pressure washers, welding sets and ladders", "Wrench", null, 20);
        saveCatIfMissing("Vending Machines", "vending-machines", "Snack and beverage automated vending units for offices/events", "ShoppingBag", null, 21);
        saveCatIfMissing("Mobile Washrooms", "mobile-washrooms", "Sanitary mobile restroom trailers for outdoor shoots & gatherings", "Shield", null, 22);
        saveCatIfMissing("Party & DJ Sound", "party-dj-sound", "PA systems, subwoofers, DJ mixers and disco lighting", "Radio", null, 23);
        saveCatIfMissing("Costumes & Fashion", "costumes-fashion", "Designer lehengas, tuxedos, theatrical props and costumes", "Scissors", null, 24);
        saveCatIfMissing("Office & Workspace", "office-workspace", "Standing desks, conference chairs and whiteboard stands", "Briefcase", null, 25);
        saveCatIfMissing("Water Sports", "water-sports", "Inflatable kayaks, life vests, paddle boards and snorkel sets", "Waves", null, 26);
        saveCatIfMissing("Heavy Gardening", "heavy-gardening", "Lawn mowers, leaf blowers, hedge trimmers and earth augers", "TreePine", null, 27);

        return map;
    }

    private Category saveCatIfMissing(String name, String slug, String desc, String icon, Category parent, int order) {
        return categoryRepository.findBySlugIgnoreCase(slug).orElseGet(() -> {
            Category c = new Category(UUID.randomUUID(), parent, name, slug, desc, icon, order);
            return categoryRepository.save(c);
        });
    }

    private void seedProducts(User owner, Map<String, Category> cats) {
        List<ListingSeed> list = List.of(
                new ListingSeed("Sony Alpha 7 IV Mirrorless Camera",
                        "33MP full-frame mirrorless camera with 4K 60p 10-bit video. Includes 2 batteries, 128GB v90 SD card, and neck strap. Perfect for weddings and commercial shoots.",
                        ProductCondition.LIKE_NEW, new BigDecimal("1200.00"), new BigDecimal("5000.00"), cats.get("cameras"),
                        "Bengaluru", "Koramangala", new BigDecimal("12.9345"), new BigDecimal("77.6265"),
                        "Govt ID required. Do not expose to salt water or rain. Return with charged batteries.", "camera-sony-a7iv"),

                new ListingSeed("Canon RF 24-70mm f/2.8L IS USM Lens",
                        "Industry-standard zoom lens with 5-stop image stabilization and f/2.8 constant aperture. Nano USM motor for fast, silent AF. Comes with front/back caps and hood.",
                        ProductCondition.LIKE_NEW, new BigDecimal("850.00"), new BigDecimal("4000.00"), cats.get("lenses"),
                        "Bengaluru", "Indiranagar", new BigDecimal("12.9784"), new BigDecimal("77.6408"),
                        "Lens filter must remain on at all times. Check optical elements upon pickup.", "lens-canon-2470"),

                new ListingSeed("DJI Mini 3 Pro Drone with RC Controller",
                        "Ultralight sub-249g folding drone with 4K HDR video, true vertical shooting, and tri-directional obstacle sensing. Includes Fly More Kit (3 batteries + hub).",
                        ProductCondition.NEW, new BigDecimal("1500.00"), new BigDecimal("8000.00"), cats.get("cameras"),
                        "Bengaluru", "HSR Layout", new BigDecimal("12.9116"), new BigDecimal("77.6474"),
                        "Fly only in permitted green zones. Strictly no indoor flight. Crash damages chargeable.", "drone-dji-mini3"),

                new ListingSeed("DeWalt 20V MAX Cordless Hammer Drill Kit",
                        "Heavy-duty 1/2-inch brushless hammer drill with 2-speed transmission. Includes two 4Ah batteries, rapid charger, side handle, and 15-piece masonry bit set.",
                        ProductCondition.GOOD, new BigDecimal("350.00"), new BigDecimal("1500.00"), cats.get("drills"),
                        "Bengaluru", "Whitefield", new BigDecimal("12.9856"), new BigDecimal("77.7314"),
                        "Clean off all dust before returning. Use provided safety goggles.", "drill-dewalt-20v"),

                new ListingSeed("Bosch Professional GKS 190 Circular Saw",
                        "1400W motor with 70mm depth of cut. Lightweight ergonomic design with turbo blower for dust-free view of the cutting line. Ideal for DIY and carpentry projects.",
                        ProductCondition.GOOD, new BigDecimal("400.00"), new BigDecimal("1800.00"), cats.get("saws"),
                        "Bengaluru", "BTM Layout", new BigDecimal("12.9165"), new BigDecimal("77.6101"),
                        "Operate with safety glasses. Only for clean wood cutting, no nails.", "saw-bosch-gks"),

                new ListingSeed("Karcher K5 High Pressure Washer 145 Bar",
                        "High performance pressure washer with water-cooled motor, 8m hose, dirt blaster, and Vario Power spray lance. Great for car detailing and patio washing.",
                        ProductCondition.LIKE_NEW, new BigDecimal("550.00"), new BigDecimal("2500.00"), cats.get("cleaning"),
                        "Bengaluru", "Koramangala", new BigDecimal("12.9279"), new BigDecimal("77.6271"),
                        "Ensure continuous water supply during operation to prevent pump burnout.", "washer-karcher-k5"),

                new ListingSeed("Sony WH-1000XM5 Noise Canceling Headphones",
                        "Industry-leading active noise canceling with 8 microphones, LDAC Hi-Res audio, and 30-hour battery life. Includes hard travel case and 3.5mm cable.",
                        ProductCondition.LIKE_NEW, new BigDecimal("450.00"), new BigDecimal("2000.00"), cats.get("audio"),
                        "Bengaluru", "Indiranagar", new BigDecimal("12.9719"), new BigDecimal("77.6412"),
                        "Ear cushions must be kept clean. Use provided case when transporting.", "audio-sony-xm5"),

                new ListingSeed("Rode Wireless PRO Dual Channel Mic System",
                        "Compact wireless microphone system with 32-bit float on-board recording, timecode, smart GainAssist, and 260m transmission range. Complete with 2 lavalier mics.",
                        ProductCondition.NEW, new BigDecimal("750.00"), new BigDecimal("3500.00"), cats.get("audio"),
                        "Bengaluru", "Jayanagar", new BigDecimal("12.9250"), new BigDecimal("77.5838"),
                        "Return all adapter cables (Lightning, USB-C, 3.5mm TRS).", "mic-rode-wireless"),

                new ListingSeed("Anker Nebula Capsule 3 Laser Mini Projector",
                        "Ultra-portable 1080p smart projector with Google TV, 300 ANSI lumens, auto-focus, and built-in 2.5 hour battery. Creates screen size up to 120 inches.",
                        ProductCondition.LIKE_NEW, new BigDecimal("650.00"), new BigDecimal("3000.00"), cats.get("projectors"),
                        "Bengaluru", "Marathahalli", new BigDecimal("12.9591"), new BigDecimal("77.6974"),
                        "Use only on clean, stable surface. Keep lens cover attached when off.", "projector-nebula-3"),

                new ListingSeed("Quechua 4-Person Waterproof Camping Tent",
                        "Fresh & Black technology reflecting sunlight to keep interior dark and cool. Wind-resistant up to 50 km/h. Sets up in 10 minutes with included stakes and flysheet.",
                        ProductCondition.GOOD, new BigDecimal("400.00"), new BigDecimal("1500.00"), cats.get("camping"),
                        "Bengaluru", "Malleshwaram", new BigDecimal("13.0031"), new BigDecimal("77.5643"),
                        "Must be returned completely dry. Shake out all dirt and clean stakes.", "tent-quechua-4p"),

                new ListingSeed("Trek Marlin 7 Mountain Bike (Large Frame)",
                        "Lightweight Alpha Silver Aluminum frame, RockShox Judy fork with lockout, Shimano Deore 1x10 drivetrain, and hydraulic disc brakes. Includes bottle cage and helmet.",
                        ProductCondition.GOOD, new BigDecimal("600.00"), new BigDecimal("2500.00"), cats.get("cycling"),
                        "Bengaluru", "Bellandur", new BigDecimal("12.9304"), new BigDecimal("77.6784"),
                        "Chain lock provided and must be used when unattended. Rider helmet mandatory.", "bike-trek-marlin7"),

                new ListingSeed("Godox AD200 Pro Portable Strobe Flash Kit",
                        "200Ws TTL pocket flash with interchangeable bare bulb and speedlite heads. 2.4G wireless X system, 500 full power flashes per charge. Includes bracket and softbox.",
                        ProductCondition.LIKE_NEW, new BigDecimal("500.00"), new BigDecimal("2500.00"), cats.get("photography"),
                        "Bengaluru", "Sadashivanagar", new BigDecimal("13.0068"), new BigDecimal("77.5813"),
                        "Handle flash tubes with care. Do not touch bulb glass directly.", "flash-godox-ad200"),

                new ListingSeed("Dyson V11 Absolute Cordless Vacuum Cleaner",
                        "Powerful cordless vacuum with dynamic load sensor, LCD screen showing run time, and anti-tangle torque drive cleaner head. Includes 5 accessories and wall dock.",
                        ProductCondition.LIKE_NEW, new BigDecimal("700.00"), new BigDecimal("3000.00"), cats.get("cleaning"),
                        "Bengaluru", "Koramangala", new BigDecimal("12.9360"), new BigDecimal("77.6200"),
                        "Empty dust bin before return. Wash filter only as instructed.", "vacuum-dyson-v11"),

                new ListingSeed("Sigma 85mm f/1.4 DG DN Art Lens (Sony E)",
                        "Supreme portrait prime lens with gorgeous bokeh, dust and splash-proof structure, and brass bayonet mount. Ideal for fashion, portraiture, and low-light events.",
                        ProductCondition.NEW, new BigDecimal("900.00"), new BigDecimal("4500.00"), cats.get("lenses"),
                        "Bengaluru", "Indiranagar", new BigDecimal("12.9720"), new BigDecimal("77.6430"),
                        "Handle with care; no abrasive cleaning cloth on lens front.", "lens-sigma-85mm"),

                new ListingSeed("JBL PartyBox 310 Portable Bluetooth Speaker",
                        "240W of powerful JBL sound with dynamic synchronized light show, guitar and mic inputs, IPX4 splashproof rating, and built-in wheels with telescopic handle.",
                        ProductCondition.LIKE_NEW, new BigDecimal("800.00"), new BigDecimal("3500.00"), cats.get("audio"),
                        "Bengaluru", "Kalyan Nagar", new BigDecimal("13.0280"), new BigDecimal("77.6400"),
                        "Do not submerge in water. Keep volume within neighborhood quiet hours.", "speaker-jbl-partybox"),

                new ListingSeed("Osprey Atmos AG 65L Expedition Backpack",
                        "Award-winning Anti-Gravity suspension system for heavy loads. Adjustable fit-on-the-fly hipbelt, integrated raincover, and trekking pole attachments.",
                        ProductCondition.GOOD, new BigDecimal("350.00"), new BigDecimal("1500.00"), cats.get("camping"),
                        "Bengaluru", "Banashankari", new BigDecimal("12.9254"), new BigDecimal("77.5468"),
                        "No food spills or sharp objects stored loosely inside.", "backpack-osprey-65l"),

                new ListingSeed("Garmin Forerunner 965 GPS Running Watch",
                        "Bright AMOLED touchscreen display, titanium bezel, built-in full color maps, HRV status, and up to 23 days of battery life in smartwatch mode. Heart rate sensor.",
                        ProductCondition.LIKE_NEW, new BigDecimal("500.00"), new BigDecimal("2500.00"), cats.get("sports"),
                        "Bengaluru", "Whitefield", new BigDecimal("12.9840"), new BigDecimal("77.7510"),
                        "Wipe clean after workouts. Use original charging cable provided.", "watch-garmin-965"),

                new ListingSeed("Makita 18V LXT Cordless Random Orbit Sander",
                        "High performance 5-inch sander with 3-speed settings (7000/9500/11000 OPM) and efficient through-the-pad dust collection system. Includes 5 sanding discs.",
                        ProductCondition.GOOD, new BigDecimal("300.00"), new BigDecimal("1200.00"), cats.get("tools"),
                        "Bengaluru", "Rajajinagar", new BigDecimal("12.9900"), new BigDecimal("77.5530"),
                        "Empty dust collection bag after use. Wear protective mask.", "sander-makita-18v"),

                new ListingSeed("Zhiyun Weebill 3S Handheld Camera Gimbal",
                        "Compact 3-axis stabilizer with 10th generation algorithms, built-in 1000 lux fill light, Bluetooth shutter control, and ergonomic wrist rest for mirrorless cameras.",
                        ProductCondition.LIKE_NEW, new BigDecimal("600.00"), new BigDecimal("2500.00"), cats.get("photography"),
                        "Bengaluru", "Koramangala", new BigDecimal("12.9350"), new BigDecimal("77.6180"),
                        "Balance camera payload correctly before powering on motors.", "gimbal-zhiyun-weebill"),

                new ListingSeed("PlayStation 5 Console with 2 DualSense Controllers",
                        "Ultra-high speed SSD, ray tracing, 4K gaming, and haptic feedback. Comes with HDMI 2.1 cable, charging dock, and 3 popular multiplayer titles on disc.",
                        ProductCondition.LIKE_NEW, new BigDecimal("750.00"), new BigDecimal("4000.00"), cats.get("electronics"),
                        "Bengaluru", "Indiranagar", new BigDecimal("12.9750"), new BigDecimal("77.6400"),
                        "Do not change console master account credentials. Keep in well-ventilated area.", "console-ps5-dualsense")
        );

        for (int i = 0; i < list.size(); i++) {
            ListingSeed s = list.get(i);
            Product p = new Product(
                    UUID.randomUUID(),
                    owner,
                    s.category,
                    s.title,
                    s.desc,
                    s.condition,
                    s.price,
                    s.deposit,
                    "INR",
                    s.city,
                    s.area,
                    s.lat,
                    s.lng,
                    s.terms
            );
            p.setStatus(ProductStatus.ACTIVE);
            Product saved = productRepository.save(p);

            // Generate clean placeholder images
            String imageKey1 = s.imgSlug + "-1.png";
            String imageKey2 = s.imgSlug + "-2.png";
            createPlaceholderImage(imageKey1, s.title, s.category.getName());
            createPlaceholderImage(imageKey2, s.title + " (Detail)", "Rentora Verified");

            ProductImage img1 = new ProductImage(UUID.randomUUID(), saved, imageKey1, "PRIMARY", 0, "seed-checksum-1");
            ProductImage img2 = new ProductImage(UUID.randomUUID(), saved, imageKey2, "GALLERY", 1, "seed-checksum-2");
            imageRepository.saveAll(List.of(img1, img2));

            // Add blocked range for 3 items to test availability filtering
            if (i % 6 == 0) {
                ProductAvailability block = new ProductAvailability(
                        UUID.randomUUID(),
                        saved,
                        LocalDate.now().plusDays(2),
                        LocalDate.now().plusDays(5),
                        "BLOCKED"
                );
                availabilityRepository.save(block);
            }

            // Seed duration pricing tiers (FR-30)
            com.rentora.domain.ProductPricingTier tierWeekly = new com.rentora.domain.ProductPricingTier(
                    saved, 7, new BigDecimal("8.00"), "Weekly Saver (8% Off)"
            );
            com.rentora.domain.ProductPricingTier tierMonthly = new com.rentora.domain.ProductPricingTier(
                    saved, 30, new BigDecimal("15.00"), "Monthly Saver (15% Off)"
            );
            pricingTierRepository.saveAll(List.of(tierWeekly, tierMonthly));

            // Seed variants for PlayStation 5 listing
            if (saved.getTitle().contains("PlayStation")) {
                com.rentora.domain.ProductVariant v1 = new com.rentora.domain.ProductVariant(
                        saved, "PS5 + 1 Controller", new BigDecimal("649.00"), new BigDecimal("3500.00"),
                        "Single DualSense controller setup for solo adventure and single-player games", 0
                );
                com.rentora.domain.ProductVariant v2 = new com.rentora.domain.ProductVariant(
                        saved, "PS5 + 2 Controllers", new BigDecimal("750.00"), new BigDecimal("4000.00"),
                        "Standard duo bundle with 2 DualSense controllers and charging base", 1
                );
                com.rentora.domain.ProductVariant v3 = new com.rentora.domain.ProductVariant(
                        saved, "PS5 + 4 Controllers + Party Pack", new BigDecimal("949.00"), new BigDecimal("5000.00"),
                        "Full party gaming setup with 4 wireless controllers and fast dock", 2
                );
                variantRepository.saveAll(List.of(v1, v2, v3));
            }
        }
    }

    private void createPlaceholderImage(String filename, String title, String subtitle) {
        try {
            Path target = this.storageDirectory.resolve(filename);
            if (Files.exists(target)) {
                return;
            }

            int width = 800;
            int height = 600;
            BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
            Graphics2D g2d = image.createGraphics();

            g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g2d.setColor(new Color(23, 26, 47)); // Midnight ink
            g2d.fillRect(0, 0, width, height);

            // Accent gradient bar
            g2d.setColor(new Color(91, 95, 239)); // Electric indigo
            g2d.fillRect(0, 0, width, 16);

            // Badge
            g2d.setColor(new Color(34, 199, 184)); // Electric teal
            g2d.setFont(new Font("SansSerif", Font.BOLD, 18));
            g2d.drawString("RENTORA MARKETPLACE", 50, 80);

            // Title
            g2d.setColor(Color.WHITE);
            g2d.setFont(new Font("SansSerif", Font.BOLD, 32));
            String displayTitle = title.length() > 32 ? title.substring(0, 29) + "..." : title;
            g2d.drawString(displayTitle, 50, 160);

            // Subtitle
            g2d.setColor(new Color(185, 183, 255)); // Soft lavender
            g2d.setFont(new Font("SansSerif", Font.PLAIN, 22));
            g2d.drawString(subtitle, 50, 210);

            // Watermark
            g2d.setColor(new Color(105, 112, 135));
            g2d.setFont(new Font("SansSerif", Font.PLAIN, 16));
            g2d.drawString("Verified Product Offering • Bangalore", 50, 540);

            g2d.dispose();

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "png", baos);
            Files.write(target, baos.toByteArray());
        } catch (Exception e) {
            log.warn("Could not generate placeholder image {}: {}", filename, e.getMessage());
        }
    }

    private record ListingSeed(
            String title, String desc, ProductCondition condition, BigDecimal price, BigDecimal deposit,
            Category category, String city, String area, BigDecimal lat, BigDecimal lng, String terms, String imgSlug
    ) {}
}
