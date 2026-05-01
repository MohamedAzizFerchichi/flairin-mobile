import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Eye, Heart, LogOut, Search } from 'lucide-react-native';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  formatMetric,
  getContentWidth,
  getExploreColumns,
  gradients,
  palette,
  radii,
  shadows,
  spacing,
} from '../theme';
import { ContentWithCreator } from '../types';
import { NavigationProp } from '@react-navigation/native';

const TOP_INSET = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;
const PAGE_SIZE = 10;

interface ExploreScreenProps {
  navigation: NavigationProp<any>;
}

function PreviewVideo({
  uri,
  poster,
  height,
  shouldPlay,
}: {
  uri: string;
  poster?: string;
  height: number;
  shouldPlay: boolean;
}) {
  if (shouldPlay) {
    return (
      <Video
        source={{ uri }}
        style={{ width: '100%', height }}
        resizeMode={ResizeMode.COVER}
        shouldPlay={shouldPlay}
        isLooping
        isMuted
        useNativeControls={false}
      />
    );
  }

  return <Image source={{ uri: poster }} style={{ width: '100%', height }} />;
}

export default function ExploreScreen({ navigation }: ExploreScreenProps) {
  const { width } = useWindowDimensions();
  const contentWidth = getContentWidth(width);
  const gridColumns = getExploreColumns(width);
  const cardGap = spacing.md;
  const cardWidth =
    (contentWidth - cardGap * (gridColumns - 1)) / gridColumns;
  const mediaHeight = Math.min(Math.max(cardWidth * 1.24, 220), 340);
  const headerPaddingTop = TOP_INSET + spacing.md;

  const [contents, setContents] = useState<ContentWithCreator[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [likedContents, setLikedContents] = useState<Set<string>>(new Set());
  const [visibleContentIds, setVisibleContentIds] = useState<Set<string>>(new Set());
  const { user, signOut } = useAuth();
  const visibleContentIdsRef = useRef<Set<string>>(new Set());
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 65,
    minimumViewTime: 160,
  });

  const onViewableItemsChanged = useRef(
    ({
      viewableItems,
    }: {
      viewableItems: Array<{ item?: ContentWithCreator | null }>;
    }) => {
      const nextVisibleIds = new Set(
        viewableItems
          .map((viewableItem) => viewableItem.item?.id)
          .filter((id): id is string => Boolean(id)),
      );

      const previousVisibleIds = visibleContentIdsRef.current;
      const hasChanged =
        nextVisibleIds.size !== previousVisibleIds.size ||
        Array.from(nextVisibleIds).some((id) => !previousVisibleIds.has(id));

      if (!hasChanged) {
        return;
      }

      visibleContentIdsRef.current = nextVisibleIds;
      setVisibleContentIds(nextVisibleIds);
    },
  );

  useEffect(() => {
    fetchContents(true);
    if (user) {
      fetchUserLikes();
    }
  }, [user]);

  const fetchUserLikes = async () => {
    if (!user) {
      return;
    }

    try {
      const { data, error } = await supabase
        .from('content_likes')
        .select('content_id')
        .eq('user_id', user.id);

      if (!error && data) {
        setLikedContents(new Set(data.map((like) => like.content_id)));
      }
    } catch (error) {
      console.error('Error fetching likes:', error);
    }
  };

  const fetchContents = async (reset = false) => {
    if (loadingMore || (!reset && !hasMore)) {
      return;
    }

    try {
      if (reset) {
        setLoading(true);
        setPage(0);
      } else {
        setLoadingMore(true);
      }

      const currentPage = reset ? 0 : page;
      const from = currentPage * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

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
            image_url,
            display_order
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (contentError) {
        throw contentError;
      }

      const creatorIds = Array.from(
        new Set((contentData || []).map((item) => item.creator_user_id)),
      );
      let profilesById = new Map<string, any>();

      if (creatorIds.length > 0) {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('user_id, display_name, username, profile_image_url')
          .in('user_id', creatorIds);

        if (profileError) {
          throw profileError;
        }

        profilesById = new Map(
          (profileData || []).map((profile: any) => [profile.user_id, profile]),
        );
      }

      const formattedContents: ContentWithCreator[] = (contentData || []).map(
        (item: any) => {
          const profile = profilesById.get(item.creator_user_id);

          return {
            id: item.id,
            title: item.title,
            description: item.description,
            video_url: item.video_url,
            creator_user_id: item.creator_user_id,
            creator_name: profile?.display_name || 'Unknown',
            creator_username: profile?.username,
            creator_avatar: profile?.profile_image_url,
            like_count: item.like_count || 0,
            view_count: item.view_count || 0,
            created_at: item.created_at,
            content_images: item.content_images || [],
          };
        },
      );

      if (reset) {
        setContents(formattedContents);
      } else {
        setContents((previous) => [...previous, ...formattedContents]);
      }

      setHasMore(formattedContents.length === PAGE_SIZE);
      setPage(currentPage + 1);
    } catch (error) {
      console.error('Error fetching contents:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const handleLike = async (contentId: string) => {
    if (!user) {
      navigation.navigate('Login');
      return;
    }

    const isLiked = likedContents.has(contentId);

    try {
      if (isLiked) {
        await supabase
          .from('content_likes')
          .delete()
          .eq('content_id', contentId)
          .eq('user_id', user.id);

        setLikedContents((previous) => {
          const next = new Set(previous);
          next.delete(contentId);
          return next;
        });

        setContents((previous) =>
          previous.map((content) =>
            content.id === contentId
              ? { ...content, like_count: Math.max(0, content.like_count - 1) }
              : content,
          ),
        );
      } else {
        await supabase.from('content_likes').insert({
          content_id: contentId,
          user_id: user.id,
        });

        setLikedContents((previous) => new Set([...previous, contentId]));

        setContents((previous) =>
          previous.map((content) =>
            content.id === contentId
              ? { ...content, like_count: content.like_count + 1 }
              : content,
          ),
        );
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchContents(true);
  }, []);

  const displayName =
    (user?.user_metadata?.display_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Visitor';

  const totalViews = contents.reduce((sum, item) => sum + item.view_count, 0);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={palette.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={palette.canvas} />
      <FlatList
        key={gridColumns}
        data={contents}
        renderItem={({ item, index }) => (
          <ContentCard
            content={item}
            index={index}
            isLiked={likedContents.has(item.id)}
            onLike={handleLike}
            onPress={() =>
              navigation.navigate('ContentDetail', { contentId: item.id })
            }
            onProfilePress={() =>
              navigation.navigate('CreatorProfile', { userId: item.creator_user_id })
            }
            cardWidth={cardWidth}
            mediaHeight={mediaHeight}
            isVideoActive={visibleContentIds.has(item.id)}
          />
        )}
        keyExtractor={(item) => item.id}
        numColumns={gridColumns}
        ListHeaderComponent={
          <View style={[styles.headerShell, { paddingTop: headerPaddingTop }]}>
            <View style={styles.heroCard}>
              <View style={styles.heroTopRow}>
                <View style={styles.heroCopy}>
                  <Text style={styles.heroTitle}>Bonjour, {displayName}</Text>
                  <Text style={styles.heroSubtitle}>
                    Discover the latest creator posts in a cleaner, focused feed.
                  </Text>
                </View>
                <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
                  <Text style={styles.logoutButtonText}>Logout</Text>
                  <LogOut size={18} color={palette.white} />
                </TouchableOpacity>
              </View>

              <View style={styles.heroStatsRow}>
                <View style={styles.heroStatCard}>
                  <Text style={styles.heroStatValue}>{contents.length}</Text>
                  <Text style={styles.heroStatLabel}>Live cards</Text>
                </View>
                <View style={styles.heroStatCard}>
                  <Text style={styles.heroStatValue}>{formatMetric(totalViews)}</Text>
                  <Text style={styles.heroStatLabel}>Views tracked</Text>
                </View>
                <View style={styles.heroStatCard}>
                  <Text style={styles.heroStatValue}>{formatMetric(likedContents.size)}</Text>
                  <Text style={styles.heroStatLabel}>Saved by you</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionEyebrow}>Discover</Text>
                <Text style={styles.sectionTitle}>Latest creator picks</Text>
              </View>
              <View style={styles.sectionBadge}>
                <Text style={styles.sectionBadgeText}>{gridColumns} column</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Search size={36} color={palette.accent} />}
            title="No live content yet"
            description="Pull to refresh once creators publish their next set of posts."
          />
        }
        contentContainerStyle={[
          styles.listContent,
          {
            width: contentWidth,
            paddingBottom: spacing.xxxl,
          },
        ]}
        columnWrapperStyle={gridColumns > 1 ? styles.row : undefined}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[palette.accent]}
            tintColor={palette.accent}
          />
        }
        onEndReached={() => fetchContents(false)}
        onEndReachedThreshold={0.45}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={palette.accent} />
            </View>
          ) : null
        }
        showsVerticalScrollIndicator={false}
        style={styles.list}
        onViewableItemsChanged={onViewableItemsChanged.current}
        viewabilityConfig={viewabilityConfig.current}
      />
    </SafeAreaView>
  );
}

interface ContentCardProps {
  content: ContentWithCreator;
  index: number;
  isLiked: boolean;
  onLike: (id: string) => void;
  onPress: () => void;
  onProfilePress: () => void;
  cardWidth: number;
  mediaHeight: number;
  isVideoActive: boolean;
}

function ContentCard({
  content,
  index,
  isLiked,
  onLike,
  onPress,
  onProfilePress,
  cardWidth,
  mediaHeight,
  isVideoActive,
}: ContentCardProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const poster =
    (content.content_images && content.content_images.length > 0
      ? content.content_images.find((image) => image.display_order === 0)?.image_url ||
        content.content_images[0]?.image_url
      : null) || 'https://via.placeholder.com/300x400?text=No+Image';

  return (
    <Animated.View
      entering={FadeInDown.delay(Math.min(index, 6) * 65).duration(450)}
      style={[styles.cardShell, { width: cardWidth }]}
    >
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.97, { damping: 14, stiffness: 180 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 14, stiffness: 180 });
        }}
      >
        <Animated.View style={[styles.card, animatedStyle]}>
          <View style={styles.mediaWrap}>
            {content.video_url ? (
              <PreviewVideo
                uri={content.video_url}
                poster={poster}
                height={mediaHeight}
                shouldPlay={isVideoActive}
              />
            ) : (
              <Image source={{ uri: poster }} style={{ width: '100%', height: mediaHeight }} />
            )}

            <LinearGradient
              colors={gradients.overlay}
              style={styles.mediaOverlay}
            />

            <View style={styles.mediaTopRow}>
              <View style={styles.tagPill}>
                <Text style={styles.tagText} numberOfLines={1}>
                  {content.video_url ? 'Video' : 'Photo story'}
                </Text>
              </View>
              <View style={styles.viewsPill}>
                <Eye size={13} color={palette.white} />
                <Text style={styles.viewsText} numberOfLines={1}>
                  {formatMetric(content.view_count)}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.cardContent}>
            <TouchableOpacity onPress={onProfilePress} style={styles.creatorRow}>
              <Image
                source={{
                  uri: content.creator_avatar || 'https://via.placeholder.com/40?text=User',
                }}
                style={styles.avatar}
              />
              <View style={styles.creatorCopy}>
                <Text style={styles.creatorName} numberOfLines={1}>
                  {content.creator_name}
                </Text>
                <Text style={styles.creatorMeta} numberOfLines={1}>
                  {content.creator_username
                    ? `@${content.creator_username}`
                    : 'Creator spotlight'}
                </Text>
              </View>
            </TouchableOpacity>

            <Text style={styles.cardTitle} numberOfLines={2}>
              {content.title}
            </Text>

            {content.description ? (
              <Text style={styles.cardDescription} numberOfLines={2}>
                {content.description}
              </Text>
            ) : null}

            <View style={styles.cardFooter}>
              <TouchableOpacity
                style={[
                  styles.likeButton,
                  isLiked && styles.likeButtonActive,
                ]}
                onPress={() => onLike(content.id)}
              >
                <Heart
                  size={15}
                  color={isLiked ? palette.danger : palette.ink}
                  fill={isLiked ? palette.danger : 'transparent'}
                />
                <Text style={styles.likeText}>{formatMetric(content.like_count)}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.canvas,
  },
  list: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.canvas,
  },
  listContent: {
    alignSelf: 'center',
  },
  headerShell: {
    paddingBottom: spacing.xl,
  },
  heroCard: {
    borderRadius: radii.xl,
    backgroundColor: palette.surfaceStrong,
    borderWidth: 1,
    borderColor: palette.line,
    padding: spacing.xl,
    ...shadows.card,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  heroCopy: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '800',
    color: palette.ink,
  },
  heroSubtitle: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 520,
    marginTop: spacing.xs,
  },
  heroStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  heroStatCard: {
    minWidth: 108,
    backgroundColor: palette.surface,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: palette.line,
  },
  heroStatValue: {
    color: palette.ink,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 2,
  },
  heroStatLabel: {
    color: palette.inkSoft,
    fontSize: 12,
    fontWeight: '600',
  },
  logoutButton: {
    borderRadius: radii.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.ink,
    borderWidth: 1,
    borderColor: palette.ink,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  logoutButtonText: {
    marginRight: spacing.xs,
    color: palette.white,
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
    letterSpacing: 1,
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
  row: {
    justifyContent: 'space-between',
  },
  cardShell: {
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: palette.surfaceStrong,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.line,
    ...shadows.soft,
  },
  mediaWrap: {
    position: 'relative',
    backgroundColor: palette.canvasMuted,
  },
  mediaOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 120,
  },
  mediaTopRow: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.xs,
  },
  tagPill: {
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: spacing.xs,
    paddingVertical: 5,
    maxWidth: '42%',
    flexShrink: 1,
  },
  tagText: {
    color: palette.white,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  viewsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    backgroundColor: 'rgba(18, 32, 51, 0.42)',
    paddingHorizontal: spacing.xs,
    paddingVertical: 5,
    maxWidth: '42%',
    minWidth: 62,
    marginRight: spacing.xs,
  },
  viewsText: {
    marginLeft: 4,
    color: palette.white,
    fontSize: 10,
    fontWeight: '700',
    flexShrink: 1,
  },
  playIcon: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    backgroundColor: palette.accent,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.soft,
  },
  cardContent: {
    padding: spacing.md,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    marginRight: spacing.sm,
    backgroundColor: palette.canvasMuted,
  },
  creatorCopy: {
    flex: 1,
  },
  creatorName: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  creatorMeta: {
    marginTop: 2,
    fontSize: 12,
    color: palette.inkSoft,
  },
  cardTitle: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
    color: palette.ink,
    marginBottom: spacing.xs,
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: palette.inkMuted,
    marginBottom: spacing.md,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.pill,
    backgroundColor: palette.surfaceTint,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: palette.line,
  },
  likeButtonActive: {
    backgroundColor: '#ffe1e8',
    borderColor: '#ffc8d4',
  },
  likeText: {
    marginLeft: spacing.xs,
    fontSize: 13,
    fontWeight: '700',
    color: palette.ink,
  },
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
});
