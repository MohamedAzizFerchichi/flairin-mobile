import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Globe,
  Heart,
  Instagram,
  Twitter,
  Youtube,
} from 'lucide-react-native';
import { NavigationProp } from '@react-navigation/native';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  formatMetric,
  getContentWidth,
  getCreatorColumns,
  gradients,
  palette,
  radii,
  shadows,
  spacing,
} from '../theme';
import { CreatorContent, Profile } from '../types';

const TOP_INSET = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

export default function CreatorProfileScreen({
  navigation,
  route,
}: {
  navigation: NavigationProp<any>;
  route: any;
}) {
  const { width } = useWindowDimensions();
  const contentWidth = getContentWidth(width, 920);
  const gridColumns = getCreatorColumns(width);
  const gridGap = spacing.sm;
  const gridItemSize =
    (contentWidth - gridGap * (gridColumns - 1)) / gridColumns;

  const { userId } = route.params;
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [contents, setContents] = useState<CreatorContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  useEffect(() => {
    fetchProfile();
    fetchContents();
    fetchFollowerCounts();
    if (user && user.id !== userId) {
      checkFollowing();
    }
  }, [userId, user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        throw error;
      }

      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchContents = async () => {
    try {
      const { data, error } = await supabase
        .from('creator_content')
        .select(`
          id,
          title,
          video_url,
          like_count,
          view_count,
          created_at,
          content_images (
            id,
            image_url,
            display_order,
            product_title,
            product_url
          )
        `)
        .eq('creator_user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setContents(data || []);
    } catch (error) {
      console.error('Error fetching contents:', error);
    }
  };

  const fetchFollowerCounts = async () => {
    try {
      const [followersResult, followingResult] = await Promise.all([
        supabase
          .from('followers')
          .select('id', { count: 'exact', head: true })
          .eq('following_user_id', userId),
        supabase
          .from('followers')
          .select('id', { count: 'exact', head: true })
          .eq('follower_user_id', userId),
      ]);

      setFollowerCount(followersResult.count || 0);
      setFollowingCount(followingResult.count || 0);
    } catch (error) {
      console.error('Error fetching follower counts:', error);
    }
  };

  const checkFollowing = async () => {
    if (!user) {
      return;
    }

    try {
      const { data, error } = await supabase
        .from('followers')
        .select('id')
        .eq('follower_user_id', user.id)
        .eq('following_user_id', userId)
        .maybeSingle();

      if (!error) {
        setIsFollowing(!!data);
      }
    } catch (error) {
      console.error('Error checking following:', error);
    }
  };

  const handleFollow = async () => {
    if (!user) {
      navigation.navigate('Login');
      return;
    }

    try {
      if (isFollowing) {
        await supabase
          .from('followers')
          .delete()
          .eq('follower_user_id', user.id)
          .eq('following_user_id', userId);

        setIsFollowing(false);
        setFollowerCount((previous) => Math.max(0, previous - 1));
      } else {
        await supabase.from('followers').insert({
          follower_user_id: user.id,
          following_user_id: userId,
        });

        setIsFollowing(true);
        setFollowerCount((previous) => previous + 1);
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  const openSocialLink = (url: string | null) => {
    if (!url) {
      return;
    }

    Linking.openURL(url);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={palette.accent} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Profile not found</Text>
      </View>
    );
  }

  const renderContentItem = ({
    item,
    index,
  }: {
    item: CreatorContent;
    index: number;
  }) => {
    const thumbnail =
      item.content_images?.find((image) => image.display_order === 0)?.image_url ||
      item.content_images?.[0]?.image_url ||
      'https://via.placeholder.com/300x300?text=No+Image';

    return (
      <Animated.View
        entering={FadeInDown.delay(index * 55).duration(420)}
        style={[styles.gridItem, { width: gridItemSize, height: gridItemSize * 1.04 }]}
      >
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() =>
            navigation.navigate('ContentDetail', { contentId: item.id })
          }
        >
          <View style={styles.gridCard}>
            <Image source={{ uri: thumbnail }} style={styles.gridImage} />
            <LinearGradient colors={gradients.overlay} style={styles.gridGradient} />
            <View style={styles.gridFooter}>
              <Text style={styles.gridTitle} numberOfLines={2}>
                {item.title}
              </Text>
              <View style={styles.gridMetric}>
                <Heart size={14} color={palette.white} fill={palette.white} />
                <Text style={styles.gridMetricText}>
                  {formatMetric(item.like_count)}
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const socialLinks = [
    {
      key: 'instagram',
      label: 'Instagram',
      url: profile.social_instagram,
      icon: <Instagram size={18} color="#d94870" />,
    },
    {
      key: 'youtube',
      label: 'YouTube',
      url: profile.social_youtube,
      icon: <Youtube size={18} color="#d93a2f" />,
    },
    {
      key: 'twitter',
      label: 'X / Twitter',
      url: profile.social_twitter,
      icon: <Twitter size={18} color={palette.ink} />,
    },
    {
      key: 'site',
      label: 'Website',
      url: profile.social_tiktok,
      icon: <Globe size={18} color={palette.sea} />,
    },
  ].filter((item) => !!item.url);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={palette.ink} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.shell, { width: contentWidth, paddingTop: TOP_INSET + spacing.md }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={20} color={palette.white} />
          </TouchableOpacity>

          <Animated.View entering={FadeIn.duration(500)} style={styles.heroCard}>
            <Image
              source={{
                uri:
                  profile.background_image_url ||
                  'https://via.placeholder.com/1200x600?text=Creator',
              }}
              style={styles.heroImage}
            />
            <LinearGradient colors={gradients.overlay} style={styles.heroGradient} />
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(450)} style={styles.profileCard}>
            <View style={styles.profileTopRow}>
              <Image
                source={{
                  uri:
                    profile.profile_image_url ||
                    'https://via.placeholder.com/100?text=User',
                }}
                style={styles.avatar}
              />

              {user && user.id !== userId ? (
                <TouchableOpacity
                  style={[
                    styles.followButton,
                    isFollowing && styles.followingButton,
                  ]}
                  onPress={handleFollow}
                >
                  <Text
                    style={[
                      styles.followButtonText,
                      isFollowing && styles.followingButtonText,
                    ]}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <Text style={styles.displayName}>
              {profile.display_name || 'Creator'}
            </Text>
            <Text style={styles.username}>
              {profile.username ? `@${profile.username}` : 'Creator profile'}
            </Text>

            {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}

            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{formatMetric(contents.length)}</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{formatMetric(followerCount)}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{formatMetric(followingCount)}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>

            {socialLinks.length > 0 ? (
              <View style={styles.socialRow}>
                {socialLinks.map((item) => (
                  <TouchableOpacity
                    key={item.key}
                    style={styles.socialChip}
                    onPress={() => openSocialLink(item.url as string)}
                  >
                    {item.icon}
                    <Text style={styles.socialChipText}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}
          </Animated.View>

          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionEyebrow}>Portfolio</Text>
              <Text style={styles.sectionTitle}>Recent posts</Text>
            </View>
            <View style={styles.sectionBadge}>
              <Text style={styles.sectionBadgeText}>{gridColumns} column</Text>
            </View>
          </View>

          {contents.length > 0 ? (
            <FlatList
              key={gridColumns}
              data={contents}
              renderItem={renderContentItem}
              keyExtractor={(item) => item.id}
              numColumns={gridColumns}
              scrollEnabled={false}
              columnWrapperStyle={gridColumns > 1 ? styles.gridRow : undefined}
              contentContainerStyle={styles.gridList}
            />
          ) : (
            <EmptyState
              icon={<Globe size={34} color={palette.accent} />}
              title="No posts yet"
              description="This creator profile is ready, but the first content card has not gone live yet."
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
  },
  shell: {
    alignSelf: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.canvas,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: palette.canvas,
  },
  errorText: {
    fontSize: 16,
    color: palette.inkMuted,
  },
  backButton: {
    position: 'absolute',
    top: TOP_INSET + spacing.lg,
    left: spacing.lg,
    zIndex: 2,
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(18, 32, 51, 0.46)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    height: 280,
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: palette.canvasMuted,
    marginBottom: spacing.xl,
    ...shadows.card,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 180,
  },
  profileCard: {
    marginTop: -90,
    marginHorizontal: spacing.md,
    backgroundColor: palette.surfaceStrong,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.line,
    ...shadows.card,
  },
  profileTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  avatar: {
    width: 108,
    height: 108,
    borderRadius: radii.pill,
    borderWidth: 4,
    borderColor: palette.surfaceStrong,
    backgroundColor: palette.canvasMuted,
  },
  followButton: {
    borderRadius: radii.pill,
    backgroundColor: palette.ink,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  followingButton: {
    backgroundColor: palette.surfaceTint,
    borderWidth: 1,
    borderColor: palette.lineStrong,
  },
  followButtonText: {
    color: palette.white,
    fontSize: 13,
    fontWeight: '700',
  },
  followingButtonText: {
    color: palette.ink,
  },
  displayName: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: spacing.xs,
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: palette.inkSoft,
    marginBottom: spacing.md,
  },
  bio: {
    fontSize: 15,
    lineHeight: 24,
    color: palette.inkMuted,
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statCard: {
    flexGrow: 1,
    minWidth: 110,
    borderRadius: radii.lg,
    backgroundColor: palette.surfaceTint,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.inkSoft,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  socialChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  socialChipText: {
    marginLeft: spacing.xs,
    color: palette.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeading: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    color: palette.inkSoft,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
    color: palette.ink,
  },
  sectionBadge: {
    borderRadius: radii.pill,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  sectionBadgeText: {
    color: palette.inkMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  gridList: {
    paddingBottom: spacing.lg,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  gridItem: {
    marginBottom: spacing.md,
  },
  gridCard: {
    flex: 1,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: palette.canvasMuted,
    borderWidth: 1,
    borderColor: palette.line,
    ...shadows.soft,
  },
  gridImage: {
    width: '100%',
    height: '100%',
    backgroundColor: palette.canvasMuted,
  },
  gridGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
  },
  gridFooter: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
  },
  gridTitle: {
    color: palette.white,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  gridMetric: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gridMetricText: {
    marginLeft: spacing.xs,
    color: palette.white,
    fontSize: 12,
    fontWeight: '700',
  },
});
