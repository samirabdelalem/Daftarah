import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, StatusBar, Platform } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient'; // Temporarily disabled for web debug
import { Colors } from '../../constants/colors';
import { Spacing, Typography, Radius } from '../../constants/sizes';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { database } from '../../database';
import { withDatabase } from '@nozbe/watermelondb/DatabaseProvider';
import withObservables from '@nozbe/with-observables';

const { width } = Dimensions.get('window');

// Mock LinearGradient for Web compatibility check
const MockLinearGradient = ({ colors, style, children }: any) => (
  <View style={[style, { backgroundColor: colors[0] }]}>{children}</View>
);

const GradientComponent = Platform.OS === 'web' ? MockLinearGradient : require('expo-linear-gradient').LinearGradient;

interface StatCardProps {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  trend?: number;
}

const StatCard = ({ title, value, icon, color, trend }: StatCardProps) => (
  <Card style={styles.statCard} variant="elevated">
    <View style={styles.statHeader}>
      <View style={[styles.iconBox, { backgroundColor: `${color}20` }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      {trend && (
        <View style={[styles.trendBadge, { backgroundColor: trend > 0 ? Colors.successLight : Colors.dangerLight }]}>
          <Ionicons name={trend > 0 ? "arrow-up" : "arrow-down"} size={12} color={trend > 0 ? Colors.success : Colors.danger} />
          <Text style={[styles.trendText, { color: trend > 0 ? Colors.success : Colors.danger }]}>{Math.abs(trend)}%</Text>
        </View>
      )}
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statTitle}>{title}</Text>
  </Card>
);

export default enhance(DashboardScreen);

const styles = StyleSheet.create({

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.actionsScroll}
          contentContainerStyle={styles.actionsScrollContent}
          decelerationRate="fast"
          nestedScrollEnabled={true}
          contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingRight: Spacing.lg }}
        >
          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/reports')}>
            <Ionicons name="calculator-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionText}>Reports</Text>
          </Card>
          
          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/customers')}>
            <Ionicons name="people-outline" size={32} color={Colors.info} />
            <Text style={styles.actionText}>Customers</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/customers')}>
            <Ionicons name="business-outline" size={32} color={Colors.secondary} />
            <Text style={styles.actionText}>Suppliers</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/purchase')}>
            <Ionicons name="bag-handle-outline" size={32} color={Colors.warning} />
            <Text style={styles.actionText}>Purchases</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push({ pathname: '/(main)/pos', params: { openDrawer: 'true' } })}>
            <Ionicons name="wallet-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionText}>Drawer</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/return-sale')}>
            <Ionicons name="return-down-back-outline" size={32} color={Colors.danger} />
            <Text style={styles.actionText}>Sales Return</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/return-purchase')}>
            <Ionicons name="return-up-forward-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.actionText}>Purch Return</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(inventory)/products/add')}>
            <Ionicons name="add-circle-outline" size={32} color={Colors.success} />
            <Text style={styles.actionText}>New Product</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(finance)/cash-drawer')}>
            <Ionicons name="cash-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionText}>Cash Box</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/more')}>
            <Ionicons name="grid-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.actionText}>More</Text>
          </Card>
        </ScrollView>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <Card style={styles.activityCard} variant="elevated">
          {[1, 2, 3].map((item, index) => (
            <View key={item} style={[styles.activityItem, index !== 2 && styles.activityDivider]}>
              <View style={[styles.activityIcon, { backgroundColor: Colors.primaryLight }]}>
                <Ionicons name="cart-outline" size={20} color={Colors.primary} />
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>Order #10{20+item}</Text>
                <Text style={styles.activitySubtitle}>2 items • Cash</Text>
              </View>
              <Text style={styles.activityAmount}>$45.00</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
};

const enhance = withObservables([], () => ({
  customersCount: database.get('customers').query().observeCount(),
  ordersCount: database.get('invoices').query(Q.where('type', 'sale')).observeCount(),
  todaysSales: database.get('invoices').query(
    Q.where('type', Q.oneOf(['sale', 'return_sale'])),
    Q.where('created_at', Q.gte(new Date().setHours(0,0,0,0)))
  ).observeWithColumns(['total', 'type']),
}));

// Helper to calculate net sales from the observed list
const DashboardScreen = ({ productsCount, customersCount, todaysSales, ordersCount }: any) => {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // Calculate Net Sales (Sale - Return)
  const netSales = todaysSales.reduce((acc: number, inv: any) => {
    if (inv.type === 'sale') return acc + inv.total;
    if (inv.type === 'return_sale') return acc - inv.total;
    return acc;
  }, 0);
  
  const formattedSales = `$${netSales.toFixed(2)}`;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <GradientComponent
        colors={[Colors.gradientStart, Colors.gradientMid, Colors.gradientEnd]}
        style={[styles.headerGradient, { paddingTop: insets.top + Spacing.lg }]}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Good Morning,</Text>
            <Text style={styles.userName}>Ahmed 👋</Text>
          </View>
          <View style={styles.storeInfo}>
            <Text style={styles.storeName}>My Store</Text>
            <Text style={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          </View>
        </View>
      </GradientComponent>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={{ paddingBottom: 100 }} // Space for TabBar
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsGrid}>
          <StatCard title="Net Sales (Today)" value={formattedSales} icon="cash-outline" color={Colors.primary} trend={12} />
          <StatCard title="Profit" value="$0.00" icon="trending-up-outline" color={Colors.success} trend={0} />
          <StatCard title="Orders" value={ordersCount?.toString() || '0'} icon="receipt-outline" color={Colors.warning} trend={-2} />
          <StatCard title="Customers" value={customersCount?.toString() || '0'} icon="people-outline" color={Colors.info} trend={5} />
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.actionsScroll}
          contentContainerStyle={styles.actionsScrollContent}
          decelerationRate="fast"
          nestedScrollEnabled={true}
        >
          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/reports')}>
            <Ionicons name="calculator-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionText}>Reports</Text>
          </Card>
          
          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/customers')}>
            <Ionicons name="people-outline" size={32} color={Colors.info} />
            <Text style={styles.actionText}>Customers</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/customers')}>
            <Ionicons name="business-outline" size={32} color={Colors.secondary} />
            <Text style={styles.actionText}>Suppliers</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/purchase')}>
            <Ionicons name="bag-handle-outline" size={32} color={Colors.warning} />
            <Text style={styles.actionText}>Purchases</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push({ pathname: '/(main)/pos', params: { openDrawer: 'true' } })}>
            <Ionicons name="wallet-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionText}>Drawer</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/return-sale')}>
            <Ionicons name="return-down-back-outline" size={32} color={Colors.danger} />
            <Text style={styles.actionText}>Sales Return</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/return-purchase')}>
            <Ionicons name="return-up-forward-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.actionText}>Purch Return</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(inventory)/products/add')}>
            <Ionicons name="add-circle-outline" size={32} color={Colors.success} />
            <Text style={styles.actionText}>New Product</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(finance)/cash-drawer')}>
            <Ionicons name="cash-outline" size={32} color={Colors.primary} />
            <Text style={styles.actionText}>Cash Box</Text>
          </Card>

          <Card style={styles.actionCard} variant="flat" onPress={() => router.push('/(main)/more')}>
            <Ionicons name="grid-outline" size={32} color={Colors.textMuted} />
            <Text style={styles.actionText}>More</Text>
          </Card>
        </ScrollView>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <Card style={styles.activityCard} variant="elevated">
          {[1, 2, 3].map((item, index) => (
            <View key={item} style={[styles.activityItem, index !== 2 && styles.activityDivider]}>
              <View style={[styles.activityIcon, { backgroundColor: Colors.primaryLight }]}>
                <Ionicons name="cart-outline" size={20} color={Colors.primary} />
              </View>
              <View style={styles.activityInfo}>
                <Text style={styles.activityTitle}>Order #10{20+item}</Text>
                <Text style={styles.activitySubtitle}>2 items • Cash</Text>
              </View>
              <Text style={styles.activityAmount}>$45.00</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
};

export default enhance(DashboardScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerGradient: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl * 2, // Extra padding for curve effect if needed
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontFamily: Typography.fontFamily,
    fontSize: Typography.base,
    color: Colors.textOnPrimary,
    opacity: 0.9,
  },
  userName: {
    fontFamily: Typography.fontFamily,
    fontSize: Typography['2xl'],
    fontWeight: '700',
    color: Colors.textOnPrimary,
  },
  storeInfo: {
    alignItems: 'flex-end',
  },
  storeName: {
    fontFamily: Typography.fontFamily,
    fontSize: Typography.lg,
    color: Colors.textOnPrimary,
    fontWeight: '600',
  },
  date: {
    fontFamily: Typography.fontFamily,
    fontSize: Typography.xs,
    color: Colors.textOnPrimary,
    opacity: 0.8,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    marginTop: -Spacing.xl, // Overlap with header
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - Spacing.lg * 2 - Spacing.md) / 2, // 2 columns
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  iconBox: {
    padding: Spacing.xs,
    borderRadius: Radius.md,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.full,
  },
  trendText: {
    fontSize: 10,
    marginLeft: 2,
    fontWeight: '600',
  },
  statValue: {
    fontSize: Typography.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  statTitle: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: Typography.lg,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
  },
  actionsScroll: {
    marginBottom: Spacing.sm,
    marginHorizontal: -Spacing.lg,
  },
  actionsScrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  actionCard: {
    width: 100,
    height: 100,
    marginRight: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    marginTop: Spacing.sm,
    fontSize: Typography.xs,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  activityCard: {
    padding: Spacing.base,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  activityDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  activityInfo: {
    flex: 1,
  },
  activityTitle: {
    fontSize: Typography.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  activitySubtitle: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
  },
  activityAmount: {
    fontSize: Typography.base,
    fontWeight: '700',
    color: Colors.success,
  },
});
