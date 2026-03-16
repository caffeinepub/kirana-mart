import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  ShoppingCart,
  Tag,
  Users,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext";

const features = [
  {
    icon: Tag,
    title: "\u20b91,200 in Coupons",
    description:
      "Get 12 \u00d7 \u20b9100 coupons on joining. Use up to 3 per day on orders above \u20b91,000.",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Users,
    title: "Earn \u20b975 per Referral",
    description:
      "Share your unique code. Every friend who joins credits \u20b975 directly to your Referral Wallet.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Wallet,
    title: "Hero Wallet (2%)",
    description:
      "Earn 2% of every purchase made by members you referred \u2014 passive income forever.",
    color: "bg-blue-50 text-blue-600",
  },
];

const testimonials = [
  {
    name: "Priya S.",
    text: "Saved \u20b92,400 in the first month with my coupons and referral bonuses!",
    stars: 5,
  },
  {
    name: "Rahul M.",
    text: "Best grocery app. My Hero Wallet earns money while I sleep.",
    stars: 5,
  },
  {
    name: "Sunita K.",
    text: "Referred 8 friends \u2014 got \u20b9600 in my wallet instantly!",
    stars: 5,
  },
];

const stars5 = [1, 2, 3, 4, 5];

export function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  return (
    <div>
      <section className="hero-gradient text-white">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold leading-tight mb-5">
              India's Smartest
              <br />
              <span className="text-green-300">Grocery Membership</span>
            </h1>
            <p className="text-lg text-white/80 mb-8 max-w-lg">
              Join Kirana Mart for just \u20b91,000 and unlock \u20b91,200 in
              instant coupons, referral bonuses, and passive Hero Wallet
              earnings.
            </p>
            <div className="flex flex-wrap gap-3">
              {!isAuthenticated ? (
                <>
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 font-semibold"
                    onClick={() => router.navigate({ to: "/register" })}
                    data-ocid="home.register_button"
                  >
                    Join Now \u2014 \u20b91,000{" "}
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-white hover:bg-white/10"
                    onClick={() => router.navigate({ to: "/shop" })}
                    data-ocid="home.shop_button"
                  >
                    <ShoppingCart className="mr-2 w-4 h-4" />
                    Shop Now
                  </Button>
                </>
              ) : !user?.isMember ? (
                <>
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 font-semibold"
                    onClick={() => router.navigate({ to: "/membership" })}
                    data-ocid="home.membership_button"
                  >
                    Get Membership <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-white hover:bg-white/10"
                    onClick={() => router.navigate({ to: "/shop" })}
                  >
                    <ShoppingCart className="mr-2 w-4 h-4" />
                    Shop Now
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 font-semibold"
                    onClick={() => router.navigate({ to: "/shop" })}
                    data-ocid="home.shop_button"
                  >
                    <ShoppingCart className="mr-2 w-4 h-4" />
                    Shop Now
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-white hover:bg-white/10"
                    onClick={() => router.navigate({ to: "/wallet" })}
                  >
                    <Wallet className="mr-2 w-4 h-4" />
                    My Wallet
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="bg-primary/5 border-y border-border">
        <div className="container mx-auto px-4 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "10,000+", label: "Happy Members" },
              { value: "\u20b91,200", label: "Coupons on Join" },
              { value: "\u20b975", label: "Per Referral" },
              { value: "2%", label: "Hero Wallet Earnings" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-display font-bold text-primary">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl font-display font-bold mb-3">
            Why Kirana Mart?
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            One membership, three powerful earning streams.
          </p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full card-hover border-border hover:border-primary/30">
                  <CardContent className="p-6">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${feature.color}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-display font-semibold text-lg mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {!user?.isMember && (
        <section className="bg-primary/5 border-y border-border py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-display font-bold mb-4">
              Ready to Save Big?
            </h2>
            <p className="text-muted-foreground mb-6">
              Join for \u20b91,000 and get \u20b91,200 worth of coupons
              immediately.
            </p>
            <div className="flex flex-wrap gap-4 justify-center mb-6">
              {[
                "12 \u00d7 \u20b9100 Coupons",
                "\u20b975 per Referral",
                "2% Hero Wallet",
                "Exclusive Deals",
              ].map((b) => (
                <div
                  key={b}
                  className="flex items-center gap-1.5 text-sm font-medium"
                >
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  {b}
                </div>
              ))}
            </div>
            <Button
              size="lg"
              className="bg-primary text-primary-foreground"
              onClick={() =>
                isAuthenticated
                  ? router.navigate({ to: "/membership" })
                  : router.navigate({ to: "/register" })
              }
              data-ocid="home.join_cta_button"
            >
              Join Now for \u20b91,000 <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </section>
      )}

      <section className="container mx-auto px-4 py-16">
        <h2 className="text-2xl font-display font-bold text-center mb-8">
          What Members Say
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="border-border">
                <CardContent className="p-5">
                  <div className="flex gap-0.5 mb-3">
                    {stars5.map((n) => (
                      <span
                        key={n}
                        className="w-4 h-4 text-amber-400 inline-block"
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-foreground/80 mb-3">
                    \u201c{t.text}\u201d
                  </p>
                  <p className="text-sm font-semibold">{t.name}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
