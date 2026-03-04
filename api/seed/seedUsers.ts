import User from '../models/User'

export const seedAdmin = async (): Promise<void> => {
  try {
    const adminEmail = 'admin@example.com'
    const adminExists = await User.findOne({ email: adminEmail })
    
    if (adminExists) {
      if (adminExists.role !== 'admin') {
        adminExists.role = 'admin'
        await adminExists.save()
        console.log('Updated existing admin user role')
      }
      return
    }

    const admin = new User({
      email: adminEmail,
      username: 'Administrator',
      passwordHash: 'admin123',
      role: 'admin'
    })

    await admin.save()
    console.log('Admin user created successfully')
  } catch (error) {
    console.error('Error seeding admin user:', error)
  }
}
