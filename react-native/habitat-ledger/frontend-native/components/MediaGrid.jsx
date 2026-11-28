import React from 'react';
import { View, Image, Text, StyleSheet, Pressable } from 'react-native';

/**
 * WhatsApp-style photo grid.
 * 1 photo: one wide tile.
 * 2 photos: two side-by-side tiles.
 * 3+ photos: one wide tile on top, two tiles below with a +N counter.
 */
export default function MediaGrid({ media = [], onRemove, size = 'card' }) {
  if (!media.length) return null;

  const photos = media.slice(0, 3);
  const extra = media.length - photos.length;
  const tileHeight = size === 'detail' ? 180 : 120;
  const bigHeight = size === 'detail' ? 260 : 180;

  const renderTile = (item, index, style) => (
    <Pressable key={item.id || item.url || index} style={[styles.tile, style]}>
      <Image
        source={{ uri: item.url || item.uri }}
        style={styles.image}
        resizeMode="cover"
      />
      {extra > 0 && index === 2 && (
        <View style={styles.extraOverlay}>
          <Text style={styles.extraText}>+{extra}</Text>
        </View>
      )}
      {onRemove && (
        <Pressable style={styles.removeButton} onPress={() => onRemove(item.id)}>
          <Text style={styles.removeText}>×</Text>
        </Pressable>
      )}
    </Pressable>
  );

  if (photos.length === 1) {
    return <View style={styles.container}>{renderTile(photos[0], 0, { height: bigHeight })}</View>;
  }

  if (photos.length === 2) {
    return (
      <View style={styles.container}>
        <View style={styles.row}>
          {renderTile(photos[0], 0, { flex: 1, height: tileHeight })}
          {renderTile(photos[1], 1, { flex: 1, height: tileHeight })}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderTile(photos[0], 0, { height: bigHeight })}
      <View style={styles.row}>
        {renderTile(photos[1], 1, { flex: 1, height: tileHeight })}
        {renderTile(photos[2], 2, { flex: 1, height: tileHeight })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
    marginTop: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 4,
  },
  tile: {
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  extraOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  extraText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 18,
  },
});
