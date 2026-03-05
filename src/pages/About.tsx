import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MapPin, Phone, Mail, Award, Users, Heart, Shield } from "lucide-react";

const About = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-primary py-20">
          <div className="section-container text-center">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
              About <span className="text-accent">Horizon</span>
            </h1>
            <p className="text-primary-foreground/70 max-w-2xl mx-auto text-lg">
              Your destination for premium products. We curate the finest selection 
              of luxury goods for discerning customers.
            </p>
          </div>
        </section>

        {/* Our Story */}
        <section className="section-container py-16">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-display text-3xl font-bold mb-6">Our Story</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Founded with a passion for quality and elegance, Horizon has grown to become 
              Sri Lanka's premier destination for luxury goods. We believe that everyone 
              deserves access to premium products that enhance their lifestyle.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Our team carefully curates each product in our collection, ensuring that 
              only the finest items make it to our customers. From designer accessories 
              to cutting-edge electronics, we bring the world's best brands to your doorstep.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="bg-muted/30 py-16">
          <div className="section-container">
            <h2 className="font-display text-3xl font-bold text-center mb-12">Our Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  icon: Award,
                  title: "Quality First",
                  description: "We only offer products that meet our strict quality standards.",
                },
                {
                  icon: Users,
                  title: "Customer Focus",
                  description: "Your satisfaction is our top priority in everything we do.",
                },
                {
                  icon: Heart,
                  title: "Passion",
                  description: "We're passionate about bringing you the best luxury experience.",
                },
                {
                  icon: Shield,
                  title: "Trust",
                  description: "Authentic products with secure transactions guaranteed.",
                },
              ].map((value) => (
                <div key={value.title} className="text-center p-6">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-accent/10 text-accent mb-4">
                    <value.icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{value.title}</h3>
                  <p className="text-muted-foreground text-sm">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Info */}
        <section className="section-container py-16">
          <h2 className="font-display text-3xl font-bold text-center mb-12">Get In Touch</h2>
          <div className="max-w-2xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center p-6 rounded-xl bg-muted/50">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground mb-4">
                  <MapPin className="h-5 w-5" />
                </div>
                <h3 className="font-semibold mb-2">Address</h3>
                <p className="text-muted-foreground text-sm">
                  123 Commerce Street,<br />Colombo 03
                </p>
              </div>
              <div className="text-center p-6 rounded-xl bg-muted/50">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground mb-4">
                  <Phone className="h-5 w-5" />
                </div>
                <h3 className="font-semibold mb-2">Phone</h3>
                <p className="text-muted-foreground text-sm">+94 11 234 5678</p>
              </div>
              <div className="text-center p-6 rounded-xl bg-muted/50">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground mb-4">
                  <Mail className="h-5 w-5" />
                </div>
                <h3 className="font-semibold mb-2">Email</h3>
                <p className="text-muted-foreground text-sm">support@horizon.com</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default About;
