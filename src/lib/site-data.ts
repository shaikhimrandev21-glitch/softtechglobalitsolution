import {
  Megaphone, Mail, Palette, Target, PenTool, BadgeDollarSign, MousePointerClick, Search,
  Share2, Youtube, Code2, MapPin, FileText, MessageCircle, ShieldCheck, type LucideIcon,
} from "lucide-react";

export const CONTACT = {
  phone: "+91-9967120414",
  phoneHref: "tel:+919967120414",
  email: "softtechglobalitsolutions@gmail.com",
  whatsapp: "https://wa.me/919967120414",
  address:
    "Shop No. 8, S K Residency, Mumbra Bypass Road, Rashid Compound, Mumbra, Thane, Maharashtra 400612.",
  map: "https://www.google.com/maps/dir//SoftTech+Global+IT+Solutions,+Shop+No.8,+S+K+Residency,+Mumbra+Bypass+Rd,+Rashid+Compound,+Mumbra,+Thane,+Maharashtra+400612/@19.1811262,73.0220598,13z/data=!4m8!4m7!1m0!1m5!1m1!1s0x3be7bf006c8463c3:0x2e3a32276a7ce716!2m2!1d73.0264148!2d19.1618209?entry=ttu&g_ep=EgoyMDI2MTEzMC4wIKXMDSoASAFQAw%3D%3D",
};

// Keep the original site photos in public/ so the site also works on localhost.
export const IMG = (p: string) => `/${p}`;

export const STATS = [
  { value: 13, suffix: "+", label: "Happy Clients" },
  { value: 14, suffix: "+", label: "Projects Done" },
  { value: 10, suffix: "x", label: "Increase Traffic" },
  { value: 16, suffix: "+", label: "Years of Experience" },
];

export const SERVICES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Code2, title: "Web Design & Development", text: "Modern, responsive, user-friendly websites that reflect your brand and drive results, with clean design, fast performance and strong SEO foundations." },
  { icon: Megaphone, title: "Digital Marketing", text: "SEO, social media, Google Business Profile optimization and PPC ads that boost visibility, attract customers and grow revenue with transparent reporting." },
  { icon: Search, title: "Search Engine Optimisation", text: "On-page content, keywords, backlinks and technical SEO to increase organic traffic and help the right customers find you on Google." },
  { icon: Share2, title: "Social Media Marketing", text: "Content creation, engagement and targeted ad campaigns across Instagram, Facebook and LinkedIn that connect you with your audience." },
  { icon: BadgeDollarSign, title: "Paid Advertising", text: "Targeted Google Ads, Facebook and Instagram campaigns that drive traffic, generate leads and deliver measurable ROI." },
  { icon: MousePointerClick, title: "PPC Consulting", text: "Campaigns that generate immediate traffic and qualified leads, continuously optimized to maximize your ad spend." },
  { icon: Target, title: "Lead Generation", text: "SEO, PPC and social strategies that attract quality customers and increase conversions with measurable outcomes." },
  { icon: Palette, title: "Graphic Design", text: "Brochures, banners, social creatives, packaging and marketing materials that leave a lasting impression." },
  { icon: PenTool, title: "Logo Design", text: "Unique, professional logos tailored to your brand's personality so you stand out and build instant recognition." },
  { icon: Mail, title: "Email Marketing", text: "Targeted campaigns, newsletters and automation sequences that nurture leads and drive repeat business." },
  { icon: Youtube, title: "YouTube Marketing", text: "Channel optimization, video SEO, content strategy and ads that turn your videos into real leads." },
  { icon: MapPin, title: "Google Business Profile", text: "Optimized listings, reviews, posts and photos to rank higher in local search and attract nearby customers." },
  { icon: FileText, title: "Content Marketing", text: "SEO-optimized blogs, articles and website content that builds trust and converts readers into customers." },
  { icon: MessageCircle, title: "WhatsApp Marketing", text: "Bulk messaging, automated replies and promotional campaigns that build stronger customer relationships." },
  { icon: ShieldCheck, title: "Online Reputation", text: "Review management and feedback response that improves your brand's image and strengthens local presence." },
];

export const WHY = [
  { title: "Best In Industry", text: "Experts in web design, branding & marketing, delivering top digital solutions for business success." },
  { title: "Professional Staff", text: "A skilled team dedicated to quality, creativity, and client success in every project." },
];

export const TESTIMONIALS = [
  ["Aqua Asian", "Their complete digital marketing approach, from website optimization to influencer marketing, boosted our restaurant's online presence and customer engagement."],
  ["Dr. Ishmail Khairidi", "Their targeted marketing campaigns helped me reach more patients, promoting my alternative therapy services effectively."],
  ["MS Cabin", "Targeted digital strategy and branding elevated our commercial reach and brought a steady stream of qualified industrial leads."],
  ["Dream Realty", "High-converting ad campaigns and social media presence significantly boosted our property inquiries and sales conversions."],
  ["Bashmakh & Co.", "Professional online positioning and strategic content marketing strengthened our credibility and client trust across the corporate sector."],
  ["FBH Tax Consultant", "Tailored marketing and search visibility helped us reach local business owners and expand our consultancy client base effortlessly."],
  ["Haya By Heena", "Visually stunning social media branding and targeted campaigns drove amazing engagement and boosted our online store orders."],
  ["Razu Hardware & Materials · UAE Client", "Local SEO optimization and targeted promotions drastically improved our store footfall and wholesale contractor leads."],
  ["AKTS Academy", "Comprehensive lead generation and social media campaigns helped us consistently fill batches and establish authority in education."],
  ["Ace Infra · International Client", "Strategic corporate branding and digital presence connected us with key commercial clients and high-value infrastructure projects."],
  ["Alnadiulfalah", "Their exceptional website development provided a seamless, professional, and engaging platform, enhancing our online presence and user experience."],
  ["Indigo Hospital", "Their 360° digital marketing approach, including SEO, PPC, and social media, significantly increased patient inquiries and hospital visibility."],
  ["Nector Hospital", "Comprehensive digital strategies, from SEO to content marketing, helped us engage more patients and establish a strong online presence."],
  ["Dr. Yogesh Patil", "Their full-scale digital marketing solutions enhanced my reputation, ensuring my services reach the right audience effectively."],
  ["Dr. Om Agrawal", "A complete digital marketing transformation boosted my clinic's online reach, attracting more cosmetic and plastic surgery patients."],
  ["Dr. Ashish Agrawal", "Their holistic digital marketing strategies, including local SEO and paid ads, helped me connect with more heart patients."],
  ["Dr. Kiran Shinde", "End-to-end digital marketing, from branding to social media, positioned me as a leading gynecologist in the region."],
  ["Dr. Kapil Khandelwal", "Their 360° marketing solutions strengthened my digital presence, increasing patient inquiries for neurosurgical treatments."],
  ["Dr. Nikita Agrawal", "Expert digital marketing strategies helped me attract more patients seeking quality women's healthcare services."],
] as const;

export const BLOGS = [
  { img: "Project%20Planning/1.jpg", tag: "Digital Marketing", text: "In today's digital age, businesses cannot afford to overlook the importance of digital marketing.", href: "https://softtechglobalitsolutions.com/digital_marketing.html" },
  { img: "Project%20Planning/2.jpg", tag: "Website Development", text: "In the digital age, having a website is no longer a luxury but a necessity for businesses.", href: "https://softtechglobalitsolutions.com/website_development.html" },
  { img: "Project%20Planning/8.jpg", tag: "IT Services", text: "In today's fast-paced digital world, businesses need reliable IT services to stay competitive.", href: "https://softtechglobalitsolutions.com/it_services.html" },
];

export const QUOTE_SERVICES = ["Digital Marketing", "Website Development", "Social Media", "Graphics Design", "SEO Optimization", "PPC Advertising", "Apps Development", "IT Services"];
