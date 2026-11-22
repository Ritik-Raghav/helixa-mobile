import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Droplet, Pill, Watch, type LucideIcon } from 'lucide-react-native'
import { colors, fonts, radius, shadow, space, text } from '../../../../theme/tokens'
import { addressLine } from '../../diagnostics/model/addressForm'
import type { Checkout } from '../api/checkoutApi'

interface ItemProps {
  icon: LucideIcon
  title: string
  detail: string
  address: string
  reference: string | null
  missingText: string
  onEdit: () => void
}

function SummaryItem({ icon: Icon, title, detail, address, reference, missingText, onEdit }: ItemProps) {
  return (
    <View style={styles.item}>
      <View style={styles.icon}>
        <Icon size={18} color={colors.teal} strokeWidth={1.6} />
      </View>
      <View style={styles.itemText}>
        <View style={styles.itemHead}>
          <Text style={styles.itemTitle}>{title}</Text>
          <Text style={styles.included}>Included</Text>
        </View>
        {reference ? (
          <>
            <Text style={styles.detail}>{detail}</Text>
            {address ? <Text style={styles.meta}>{`Delivered to ${address}`}</Text> : null}
            <Text style={styles.meta}>{`Reference ${reference}`}</Text>
          </>
        ) : (
          <Text style={styles.missing}>{missingText}</Text>
        )}
        <Pressable accessibilityRole="button" accessibilityLabel={`${reference ? 'Edit' : 'Add'} ${title.toLowerCase()}`} onPress={onEdit} hitSlop={8} style={styles.edit}>
          <Text style={styles.editText}>{reference ? 'Edit' : 'Add details'}</Text>
        </Pressable>
      </View>
    </View>
  )
}

/** G10/G11: the diagnostics about to be ordered, shown as one package (BR-01). */
export function OrderSummary({ checkout, inclusion, onEdit }: { checkout: Checkout; inclusion: string; onEdit: () => void }) {
  const { bloodTest, ring, payment } = checkout

  return (
    <View style={[styles.card, shadow.card]}>
      <View style={styles.accent} />
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">{`Included in your HELIXA ${inclusion}`}</Text>
        {!payment ? (
          <View style={styles.chip}>
            <View style={styles.chipDot} />
            <Text style={styles.chipText}>Test mode</Text>
          </View>
        ) : null}
      </View>
      <SummaryItem
        icon={Droplet}
        title="Blood test"
        detail={bloodTest?.panelName ?? ''}
        address={addressLine(bloodTest?.address ?? null)}
        reference={bloodTest?.reference ?? null}
        missingText="Add where the laboratory should send your kit."
        onEdit={onEdit}
      />
      <SummaryItem
        icon={Watch}
        title="Monitoring ring"
        detail={ring?.sizingKit ? 'Sizing kit first, then your ring' : `Size ${ring?.size ?? ''}`}
        address={addressLine(ring?.address ?? null)}
        reference={ring?.reference ?? null}
        missingText="Choose your size and delivery address."
        onEdit={onEdit}
      />
      <View style={styles.medication}>
        <Pill size={15} color={colors.gold} strokeWidth={1.7} />
        <Text style={styles.medicationText}>Medication is charged separately and is not included in this payment.</Text>
      </View>
      {!payment ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Online payment isn't connected yet. Confirming places your orders without taking a payment: your blood test goes to the
            laboratory and your ring order to the HELIXA team.
          </Text>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    gap: space[4],
    padding: space[5],
    paddingTop: space[6],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: 2,
    backgroundColor: colors.gold,
    opacity: 0.75,
  },
  head: {
    gap: space[3],
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 33,
    color: colors.teal,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space[2],
    paddingVertical: 4,
    paddingHorizontal: space[3],
    borderWidth: 1,
    borderColor: colors.goldLight,
    borderRadius: radius.pill,
    backgroundColor: colors.goldTint,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  chipText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xxs,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.teal,
  },
  item: {
    flexDirection: 'row',
    gap: space[3],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: colors.neutralBg,
  },
  itemText: {
    flex: 1,
    gap: space[1],
  },
  itemHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
  },
  itemTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.md,
    color: colors.text,
  },
  included: {
    paddingVertical: 3,
    paddingHorizontal: space[2],
    borderRadius: radius.pill,
    overflow: 'hidden',
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.success,
    backgroundColor: colors.successBg,
  },
  detail: {
    fontFamily: fonts.sansMedium,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.text,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  missing: {
    fontFamily: fonts.sans,
    fontSize: text.sm,
    lineHeight: 20,
    color: colors.pending,
  },
  edit: {
    alignSelf: 'flex-start',
    marginTop: space[1],
  },
  editText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: text.xs,
    color: colors.gold,
  },
  medication: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  medicationText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  notice: {
    padding: space[3],
    borderRadius: radius.md,
    backgroundColor: colors.ivorySoft,
  },
  noticeText: {
    fontFamily: fonts.sans,
    fontSize: text.xs,
    lineHeight: 18,
    color: colors.textSecondary,
  },
})
