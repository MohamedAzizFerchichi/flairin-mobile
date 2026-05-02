import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Video, ResizeMode } from 'expo-av';
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  Heart,
  Play,
  Share2,
} from 'lucide-react-native';
import { NavigationProp } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  formatMetric,
  getContentWidth,
  gradients,
  palette,
  radii,
  shadows,
  spacing,
} from '../theme';
import { ContentImage, ContentWithCreator } from '../types';

const TOP_INSET = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

export default function ContentDetailScreen({
  navigation,
  route,
}: {
  navigation: NavigationProp<any>;
  route: any;
}) {
  const { width } = useWindowDimensions();
  const contentWidth = getContentWidth(width, 860);
  const heroHeight = Math.min(Math.max(contentWidth * 0.72, 300), 500);

  const { contentId } = route.params;
  const { user } = useAuth();
  const [content, setContent] = useState<ContentWithCreator | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const videoRef = useRef<Video>(null);

  useEffect(() => {
    fetchContent();
    incrementViewCount();
  }, [contentId]);

  useEffect(() => {
    if (user && content) {
      checkLiked();
      checkFollowing();
    }
  }, [user, content]);

  useEffect(() => {
    setIsPlaying(Boolean(content?.video_url));
    setIsVideoReady(false);
  }, [content?.id, content?.video_url]);

  const fetchContent = async () => {
    try {
      const { data: contentData, error: contentError } = await supabase
        .from('creator_content')
        .select(`
          id,
          title,
          description,
          video_url,
          creator_user_id,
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
        .eq('id', contentId)
        .eq('is_active', true)
        .single();

      if (contentError) {
        throw contentError;
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('user_id, display_name, username, profile_image_url')
        .eq('user_id', contentData.creator_user_id)
        .single();

      if (profileError) {
        throw profileError;
      }

      setContent({
        id: contentData.id,
        title: contentData.title,
        description: contentData.description,
        video_url: contentData.video_url,
        creator_user_id: contentData.creator_user_id,
        creator_name: profileData?.display_name || 'Unknown',
        creator_username: profileData?.username,
        creator_avatar: profileData?.profile_image_url,
        like_count: contentData.like_count || 0,
        view_count: contentData.view_count || 0,
        created_at: contentData.created_at,
        content_images: contentData.content_images || [],
      });
    } catch (error) {
      console.error('Error fetching content:', error);
    } finally {
      setLoading(false);
    }
  };

  const incrementViewCount = async () => {
    try {
      await supabase.rpc('increment_content_views', {
        content_id: contentId,
      });
    } catch (error) {
      console.error('Error incrementing view count:', error);
    }
  };

  const checkLiked = async () => {
    if (!user || !content) {
      return;
    }

    try {
      const { data, error } = await supabase
        .from('content_likes')
        .select('id')
        .eq('content_id', contentId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (!error) {
        setIsLiked(!!data);
      }
    } catch (error) {
      console.error('Error checking liked:', error);
    }
  };

  const checkFollowing = async () => {
    if (!user || !content) {
      return;
    }

    try {
      const { data, error } = await supabase
        .from('followers')
        .select('id')
        .eq('follower_user_id', user.id)
        .eq('following_user_id', content.creator_user_id)
        .maybeSingle();

      if (!error) {
        setIsFollowing(!!data);
      }
    } catch (error) {
      console.error('Error checking following:', error);
    }
  };

  const handleLike = async () => {
    if (!user) {
      navigation.navigate('Login');
      return;
    }

    try {
      if (isLiked) {
        await supabase
          .from('content_likes')
          .delete()
          .eq('content_id', contentId)
          .eq('user_id', user.id);

        setIsLiked(false);
        setContent((previous) =>
          previous
            ? { ...previous, like_count: Math.max(0, previous.like_count - 1) }
            : null,
        );
      } else {
        await supabase.from('content_likes').insert({
          content_id: contentId,
          user_id: user.id,
        });

        setIsLiked(true);
        setContent((previous) =>
          previous ? { ...previous, like_count: previous.like_count + 1 } : null,
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleFollow = async () => {
    if (!user || !content) {
      navigation.navigate('Login');
      return;
    }

    try {
      if (isFollowing) {
        await supabase
          .from('followers')
          .delete()
          .eq('follower_user_id', user.id)
          .eq('following_user_id', content.creator_user_id);

        setIsFollowing(false);
      } else {
        await supabase.from('followers').insert({
          follower_user_id: user.id,
          following_user_id: content.creator_user_id,
        });

        setIsFollowing(true);
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  const openProductLink = (url: string | null | undefined) => {
    if (!url) {
      return;
    }

    Linking.openURL(url);
  };

  const handleShare = async () => {
    if (!content) {
      return;
    }

    try {
      await Share.share({
        message: content.description
          ? `${content.title}\n\n${content.description}`
          : content.title,
      });
    } catch (error) {
      console.error('Error sharing content:', error);
    }
  };

  const toggleVideoPlayback = async () => {
    if (!content?.video_url || !videoRef.current) {
      return;
    }

    try {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
        setIsPlaying(false);
      } else {
        await videoRef.current.playAsync();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Video toggle error', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={palette.accent} />
      </View>
    );
  }

  if (!content) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Content not found</Text>
      </View>
    );
  }

  const heroImage =
    content.content_images?.find((image) => image.display_order === 0)?.image_url ||
    content.content_images?.[0]?.image_url ||
    'https://via.placeholder.com/600x400?text=No+Image';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.shell, { width: contentWidth, paddingTop: TOP_INSET + spacing.md }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={20} color={palette.ink} />
          </TouchableOpacity>

          <Animated.View entering={FadeIn.duration(500)} style={styles.heroShell}>
            <View style={[styles.heroCard, { height: heroHeight }]}>
              {content.video_url ? (
                <TouchableOpacity
                  activeOpacity={1}
                  style={styles.heroTapZone}
                  onPress={toggleVideoPlayback}
                >
                  <Video
                    ref={videoRef}
                    source={{ uri: content.video_url }}
                    style={[styles.heroImage, { height: heroHeight }]}
                    resizeMode={ResizeMode.CONTAIN}
                    useNativeControls={false}
                    shouldPlay={isPlaying}
                    isLooping
                    onLoadStart={() => setIsVideoReady(false)}
                    onReadyForDisplay={() => setIsVideoReady(true)}
                  />
                  {!isVideoReady ? (
                    <View style={styles.heroLoadingOverlay} pointerEvents="none">
                      <ActivityIndicator size="large" color={palette.white} />
                    </View>
                  ) : null}
                  {!isPlaying ? (
                    <View style={styles.heroPlayOverlay} pointerEvents="none">
                      <View style={styles.heroPlayButton}>
                        <Play size={30} color={palette.white} fill={palette.white} />
                      </View>
                    </View>
                  ) : null}
                </TouchableOpacity>
              ) : (
                <Image source={{ uri: heroImage }} style={[styles.heroImage, { height: heroHeight }]} />
              )}

              <LinearGradient colors={gradients.overlay} style={styles.heroGradient} />

              <View style={styles.heroTopRow}>
                <View style={styles.heroTag}>
                  <Text style={styles.heroTagText}>
                    {content.video_url ? 'Video spotlight' : 'Photo story'}
                  </Text>
                </View>
                <View style={styles.heroMetricsPill}>
                  <Eye size={14} color={palette.white} />
                  <Text style={styles.heroMetricsText}>
                    {formatMetric(content.view_count)} views
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(450)} style={styles.infoCard}>
            <View style={styles.creatorRow}>
              <TouchableOpacity
                style={styles.creatorProfileTap}
                onPress={() =>
                  navigation.navigate('CreatorProfile', {
                    userId: content.creator_user_id,
                  })
                }
              >
                <Image
                  source={{
                    uri:
                      content.creator_avatar ||
                      'https://via.placeholder.com/80?text=User',
                  }}
                  style={styles.creatorAvatar}
                />
                <View style={styles.creatorMeta}>
                  <Text style={styles.creatorName}>{content.creator_name}</Text>
                  <Text style={styles.creatorUsername}>
                    {content.creator_username
                      ? `@${content.creator_username}`
                      : 'Creator profile'}
                  </Text>
                </View>
              </TouchableOpacity>

              {user && user.id !== content.creator_user_id ? (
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

            <Text style={styles.title}>{content.title}</Text>

            {content.description ? (
              <Text style={styles.description}>{content.description}</Text>
            ) : null}

            <View style={styles.metricsRow}>
              <LikeButton
                isLiked={isLiked}
                onPress={handleLike}
                count={content.like_count}
              />
              <View style={styles.metricChip}>
                <Eye size={16} color={palette.inkMuted} />
                <Text style={styles.metricText}>
                  {formatMetric(content.view_count)}
                </Text>
              </View>
              <TouchableOpacity style={styles.metricChip} onPress={handleShare}>
                <Share2 size={16} color={palette.inkMuted} />
                <Text style={styles.metricText}>Share</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {content.content_images && content.content_images.length > 0 ? (
            <Animated.View entering={FadeInDown.delay(120).duration(450)} style={styles.sectionCard}>
              <Text style={styles.sectionEyebrow}>Products</Text>
              <Text style={styles.sectionTitle}>Shop the featured pieces</Text>

              {content.content_images
                .slice()
                .sort((a, b) => a.display_order - b.display_order)
                .map((image, index) => (
                  <ProductCard
                    key={image.id}
                    image={image}
                    index={index}
                    onPress={() => openProductLink(image.product_url)}
                  />
                ))}
            </Animated.View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

interface LikeButtonProps {
  isLiked: boolean;
  onPress: () => void;
  count: number;
}

function LikeButton({ isLiked, onPress, count }: LikeButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSequence(withSpring(1.12), withSpring(1));
    onPress();
  };

  return (
    <TouchableOpacity
      style={[styles.metricChip, isLiked && styles.metricChipActive]}
      onPress={handlePress}
    >
      <Animated.View style={animatedStyle}>
        <Heart
          size={16}
          color={isLiked ? palette.danger : palette.inkMuted}
          fill={isLiked ? palette.danger : 'transparent'}
        />
      </Animated.View>
      <Text style={styles.metricText}>{formatMetric(count)}</Text>
    </TouchableOpacity>
  );
}

interface ProductCardProps {
  image: ContentImage;
  index: number;
  onPress: () => void;
}

function ProductCard({ image, index, onPress }: ProductCardProps) {
  return (
    <Animated.View entering={FadeInDown.delay(180 + index * 80).duration(420)}>
      <TouchableOpacity
        style={styles.productCard}
        onPress={onPress}
        activeOpacity={0.92}
      >
        <Image source={{ uri: image.image_url }} style={styles.productImage} />
        <View style={styles.productInfo}>
          <Text style={styles.productTitle}>
            {image.product_title || 'Featured product'}
          </Text>
          <Text style={styles.productBody}>
            Product links stay attached to the story so users can move from
            inspiration to purchase quickly.
          </Text>
          {image.product_url ? (
            <View style={styles.productLinkRow}>
              <ExternalLink size={15} color={palette.accentStrong} />
              <Text style={styles.productLinkText}>Open product</Text>
            </View>
          ) : null}
        </View>
      </TouchableOpacity>
    </Animated.View>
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
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: palette.surfaceStrong,
    borderWidth: 1,
    borderColor: palette.line,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.soft,
  },
  heroShell: {
    marginBottom: spacing.lg,
  },
  heroCard: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    backgroundColor: palette.canvasMuted,
    borderWidth: 1,
    borderColor: palette.line,
    ...shadows.card,
  },
  heroImage: {
    width: '100%',
    backgroundColor: palette.canvasMuted,
  },
  heroTapZone: {
    flex: 1,
  },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 140,
  },
  heroTopRow: {
    position: 'absolute',
    top: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  heroTagText: {
    color: palette.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  heroMetricsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(18, 32, 51, 0.44)',
  },
  heroMetricsText: {
    marginLeft: spacing.xs,
    color: palette.white,
    fontSize: 12,
    fontWeight: '700',
  },
  heroPlayOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(18, 32, 51, 0.26)',
  },
  heroLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(18, 32, 51, 0.18)',
  },
  heroPlayButton: {
    width: 76,
    height: 76,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.accent,
    ...shadows.card,
  },
  infoCard: {
    backgroundColor: palette.surfaceStrong,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.line,
    marginBottom: spacing.lg,
    ...shadows.soft,
  },
  creatorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  creatorProfileTap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  creatorAvatar: {
    width: 56,
    height: 56,
    borderRadius: radii.pill,
    marginRight: spacing.md,
    backgroundColor: palette.canvasMuted,
  },
  creatorMeta: {
    flex: 1,
  },
  creatorName: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: 2,
  },
  creatorUsername: {
    fontSize: 13,
    color: palette.inkSoft,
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
  title: {
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: palette.inkMuted,
    marginBottom: spacing.lg,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    backgroundColor: palette.surfaceTint,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  metricChipActive: {
    backgroundColor: '#ffe4ea',
    borderColor: '#ffc8d4',
  },
  metricText: {
    marginLeft: spacing.xs,
    color: palette.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  sectionCard: {
    backgroundColor: palette.surfaceStrong,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.line,
    ...shadows.soft,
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
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: spacing.lg,
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  productImage: {
    width: 92,
    height: 92,
    borderRadius: radii.md,
    backgroundColor: palette.canvasMuted,
  },
  productInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: spacing.xs,
  },
  productBody: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.inkMuted,
    marginBottom: spacing.sm,
  },
  productLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productLinkText: {
    marginLeft: spacing.xs,
    color: palette.accentStrong,
    fontSize: 13,
    fontWeight: '700',
  },
});
