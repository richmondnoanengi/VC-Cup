import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Trophy, Users, Target, Award } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: <Users className="w-12 h-12" />,
      title: '16 Teams',
      description: 'Join one of 16 competitive teams in the tournament'
    },
    {
      icon: <Target className="w-12 h-12" />,
      title: 'All Positions',
      description: 'GK, DF, MF, FW - Every position matters'
    },
    {
      icon: <Award className="w-12 h-12" />,
      title: 'Compete & Win',
      description: 'Show your skills and become a champion'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary via-primary-dark to-green-900 text-white py-20 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="container mx-auto px-4 text-center relative z-10"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-10 left-10 w-32 h-32 opacity-10"
          >
            <Trophy className="w-full h-full" />
          </motion.div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            Welcome to <span className="text-secondary">VC Cup</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto opacity-90">
            The ultimate football tournament experience. Register now and join your team!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn btn-secondary text-lg px-8 py-4">
              Register Now
            </Link>
            <Link to="/login" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary text-lg px-8 py-4">
              Login
            </Link>
          </div>
        </motion.div>

        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-white rounded-full opacity-20"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -100],
                opacity: [0.2, 0]
              }}
              transition={{
                duration: Math.random() * 5 + 5,
                repeat: Infinity,
                delay: Math.random() * 5
              }}
            />
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-4xl font-bold text-center mb-12"
          >
            Tournament Features
          </motion.h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="card text-center hover:scale-105"
              >
                <div className="text-primary mb-4 flex justify-center">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-primary-dark text-white">
        <div className="container mx-auto px-4 text-center">
          <motion.h2
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-4xl font-bold mb-6"
          >
            Ready to Join the Tournament?
          </motion.h2>
          <p className="text-xl mb-8 opacity-90">
            Register today and become part of the VC Cup legacy
          </p>
          <Link to="/register" className="btn btn-secondary text-lg px-8 py-4">
            Get Started
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
